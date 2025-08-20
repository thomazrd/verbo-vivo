
'use server';

/**
 * @fileOverview A Genkit flow to execute a Legado automation task.
 * This flow orchestrates the entire automation process, from single steps to full process execution.
 */

import { ai, getModel } from '@/ai/genkit';
import { adminDb, ensureFirebaseAdmin } from '@/lib/firebase-admin';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { LegadoAutomationInputSchema, LegadoAutomationOutputSchema, type LegadoAgent, type LegadoAutomationInput, type LegadoAutomationOutput, type LegadoProcess, type LegadoStage, type LegadoTask, type AutomationResult } from '@/lib/types';

/**
 * Main server action to trigger the Legado automation flow.
 * @param input The input containing user and task identifiers.
 * @returns A promise that resolves with the outcome of the automation.
 */
export async function executeLegadoAutomation(input: LegadoAutomationInput): Promise<LegadoAutomationOutput> {
  ensureFirebaseAdmin();
  return legadoAutomationFlow(input);
}


const legadoAutomationFlow = ai.defineFlow(
  {
    name: 'legadoAutomationFlow',
    inputSchema: LegadoAutomationInputSchema,
    outputSchema: LegadoAutomationOutputSchema,
  },
  async ({ uid, boardId, taskId }) => {
    
    console.log(`[Legado Flow] Iniciando automação para taskId: ${taskId} por uid: ${uid}`);
    const taskRef = doc(adminDb, `legadoBoards/${boardId}/tasks/${taskId}`);
    
    try {
        // Step 1: Read all necessary data upfront and set status to RUNNING
        console.log('[Legado Flow] Lendo documento da tarefa e do quadro...');
        const taskDoc = await taskRef.get();
        if (!taskDoc.exists) {
            throw new Error("Tarefa não encontrada.");
        }
        const taskData = { id: taskDoc.id, ...taskDoc.data() } as LegadoTask;
        console.log(`[Legado Flow] Tarefa "${taskData.title}" lida. Status atual: ${taskData.automationStatus}`);
      
        const boardDoc = await adminDb.doc(`legadoBoards/${boardId}`).get();
        if (!boardDoc.exists() || boardDoc.data()!.ownerId !== uid) {
          throw new Error("Acesso ao quadro negado.");
        }
      
        const processId = taskData.selectedProcessId || boardDoc.data()!.processId;
        if (!processId) {
          throw new Error("ID do processo de automação não encontrado.");
        }
        console.log(`[Legado Flow] Lendo processo com ID: ${processId}`);
        const processDoc = await adminDb.doc(`legadoProcesses/${processId}`).get();
        if (!processDoc.exists()) {
          throw new Error("Processo de automação não encontrado.");
        }
        const process = processDoc.data() as LegadoProcess;
        console.log(`[Legado Flow] Processo "${process.name}" lido.`);

        // Fetch all potentially needed agents at once
        const allAgentIds = [...new Set(process.stages.flatMap(s => s.agentIds || []))];
        if (taskData.selectedAgentId) allAgentIds.push(taskData.selectedAgentId);
        let agents: LegadoAgent[] = [];
        if (allAgentIds.length > 0) {
            const agentDocs = await adminDb.collection('legadoAgents').where(FieldValue.documentId(), 'in', allAgentIds).get();
            agents = agentDocs.docs.map(d => ({id: d.id, ...d.data()}) as LegadoAgent);
        }

        // Step 2: Determine which stages to run based on automation type
        let stagesToRun: Partial<LegadoStage>[] = [];
        const automationSource = 'agents'; // Placeholder if you plan to re-add direct prompts later

        switch (taskData.automationType) {
            case 'FULL_PROCESS':
                stagesToRun = process.stages.filter(s => s.type === 'AUTOMATED');
                break;
            case 'SINGLE_STEP':
                const singleStage = process.stages.find(s => s.id === taskData.selectedStepId);
                if (singleStage && singleStage.type === 'AUTOMATED') stagesToRun.push(singleStage);
                break;
            case 'SINGLE_AGENT':
                const agent = agents.find(a => a.id === taskData.selectedAgentId);
                if (agent) stagesToRun.push({ id: 'single-agent', name: agent.name, type: 'AUTOMATED', agentIds: [agent.id] });
                break;
        }
        console.log(`[Legado Flow] Tipo de automação: ${taskData.automationType}. Etapas para executar: ${stagesToRun.length}`);

        if (stagesToRun.length === 0 && taskData.automationType !== 'MANUAL') {
            await taskRef.update({ automationStatus: 'COMPLETED' });
            return { success: true, message: 'Nenhuma etapa automatizada para executar.' };
        }

        // Step 3: Set status to running and clear previous results before loop
        console.log('[Legado Flow] Atualizando status da tarefa para RUNNING.');
        await taskRef.update({ automationStatus: 'RUNNING', automationResults: [] });

        let currentInput = taskData.automationInput || taskData.title;

        for (const stage of stagesToRun) {
            console.log(`[Legado Flow] Executando etapa: ${stage.name}`);
            try {
              let stagePrompt = "";
              if (stage.agentIds && stage.agentIds.length > 0) {
                stagePrompt = agents
                    .filter(a => stage.agentIds!.includes(a.id))
                    .map(a => a.prompt)
                    .join('\\n\\n---\\n\\n');
              } else if (stage.directPrompt) { // Fallback for direct prompt if needed
                stagePrompt = stage.directPrompt;
              }
    
              if (!stagePrompt) {
                console.log(`[Legado Flow] Etapa ${stage.name} pulada (sem prompt).`);
                continue;
              }
    
              const fullPrompt = `Contexto Anterior: ${currentInput}\\n\\n---\\n\\nSua Missão: ${stagePrompt}`;
              
              console.log(`[Legado Flow] Enviando prompt para a IA para a etapa ${stage.name}.`);
              const llmResponse = await ai.generate({ model: getModel(), prompt: fullPrompt });
              
              const output = llmResponse.text;
              console.log(`[Legado Flow] Resposta da IA recebida para a etapa ${stage.name}.`);
    
              currentInput = output; // Critical: Output of this stage is input for the next
    
              const result: AutomationResult = {
                stageId: stage.id!,
                stageName: stage.name!,
                output: output,
                error: null,
                completedAt: Timestamp.now(),
              };
              
              console.log(`[Legado Flow] Atualizando tarefa com resultado da etapa ${stage.name}.`);
              // Atomically add the new result to the array
              await taskRef.update({ 
                  automationResults: FieldValue.arrayUnion(result) 
              });
    
            } catch (stageError: any) {
                console.error(`[Legado Flow] Erro na etapa '${stage.name}':`, stageError);
                const errorResult: AutomationResult = {
                    stageId: stage.id!,
                    stageName: stage.name!,
                    output: '',
                    error: String(stageError.message || stageError),
                    completedAt: Timestamp.now(),
                };
                await taskRef.update({ 
                    automationStatus: 'FAILED',
                    automationResults: FieldValue.arrayUnion(errorResult),
                });
                throw new Error(`Falha na etapa '${stage.name}': ${errorResult.error}`);
            }
        }
      
        console.log('[Legado Flow] Todas as etapas concluídas. Atualizando status para COMPLETED.');
        await taskRef.update({ automationStatus: 'COMPLETED' });
        return { success: true, message: 'Automação concluída com sucesso.' };

    } catch (e: any) {
        const errorMessage = String(e.message || e);
        console.error("[Legado Flow] Erro fatal no fluxo:", errorMessage);
        
        await taskRef.update({ 
            automationStatus: 'FAILED',
            automationResults: FieldValue.arrayUnion({
                stageId: 'execution-error',
                stageName: 'Falha na Execução do Fluxo',
                output: '',
                error: errorMessage,
                completedAt: Timestamp.now(),
            }),
        }).catch(updateErr => {
            console.error("[Legado Flow] FALHA AO ATUALIZAR A TAREFA COM O ERRO FATAL:", updateErr);
        });

        return { success: false, message: errorMessage };
    }
  }
);
