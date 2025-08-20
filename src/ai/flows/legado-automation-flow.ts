
'use server';

/**
 * @fileOverview A Genkit flow to execute a Legado automation task.
 */

import { ai, getModel } from '@/ai/genkit';
import { db } from '@/lib/firebase-admin';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import type { LegadoAgent, LegadoProcess, LegadoTask, AutomationResult, LegadoAutomationInput, LegadoAutomationOutput } from '@/lib/types';
import { LegadoAutomationInputSchema, LegadoAutomationOutputSchema } from '@/lib/types';

// Wrapper function to be called as a server action
export async function executeLegadoAutomation(input: LegadoAutomationInput): Promise<LegadoAutomationOutput> {
  return legadoAutomationFlow(input);
}


const legadoAutomationFlow = ai.defineFlow(
  {
    name: 'legadoAutomationFlow',
    inputSchema: LegadoAutomationInputSchema,
    outputSchema: LegadoAutomationOutputSchema,
  },
  async ({ uid, boardId, taskId }) => {
    console.log(`[Legado Flow] Iniciando automação para taskId: ${taskId}`);

    const taskRef = db.doc(`legadoBoards/${boardId}/tasks/${taskId}`);
    let taskData: LegadoTask;

    try {
        console.log('[Legado Flow] Lendo documento da tarefa...');
        const taskDoc = await taskRef.get();
        if (!taskDoc.exists) {
            console.error('[Legado Flow] Erro: Tarefa não encontrada.');
            throw new Error("Tarefa não encontrada.");
        }
        taskData = { id: taskDoc.id, ...taskDoc.data() } as LegadoTask;
        console.log('[Legado Flow] Documento da tarefa lido com sucesso.');

        console.log('[Legado Flow] Lendo documento do quadro...');
        const boardDoc = await db.doc(`legadoBoards/${boardId}`).get();
        if (!boardDoc.exists() || boardDoc.data()!.ownerId !== uid) {
            console.error('[Legado Flow] Erro: Acesso ao quadro negado.');
            throw new Error("Acesso ao quadro negado.");
        }
        console.log('[Legado Flow] Documento do quadro lido com sucesso.');
        
        const processId = taskData.selectedProcessId || boardDoc.data()!.processId;
        if (!processId) {
            console.error('[Legado Flow] Erro: ID do processo não encontrado.');
            throw new Error("ID do processo não encontrado.");
        }
        
        console.log(`[Legado Flow] Lendo processo com ID: ${processId}`);
        const processDoc = await db.doc(`legadoProcesses/${processId}`).get();
        if (!processDoc.exists()) {
            console.error('[Legado Flow] Erro: Processo de automação não encontrado.');
            throw new Error("Processo de automação não encontrado.");
        }
        const process = processDoc.data() as LegadoProcess;
        console.log('[Legado Flow] Processo lido com sucesso.');

        const allAgentIds = process.stages.flatMap(s => s.agentIds || []);
        if (taskData.selectedAgentId) allAgentIds.push(taskData.selectedAgentId);
        
        let agents: LegadoAgent[] = [];
        const uniqueAgentIds = [...new Set(allAgentIds)];
        if (uniqueAgentIds.length > 0) {
            console.log(`[Legado Flow] Lendo agentes: ${uniqueAgentIds.join(', ')}`);
            const agentRefs = uniqueAgentIds.map(id => db.doc(`legadoAgents/${id}`));
            const agentDocs = await db.getAll(...agentRefs);
            agents = agentDocs.map(d => ({id: d.id, ...d.data()} as LegadoAgent)).filter(a => a.name);
            console.log('[Legado Flow] Agentes lidos com sucesso.');
        }
        
        let stagesToRun: Partial<LegadoStage>[] = [];
        switch(taskData.automationType) {
            case 'FULL_PROCESS':
                stagesToRun = process.stages.filter(s => s.type === 'AUTOMATED');
                break;
            case 'SINGLE_STEP':
                const singleStage = process.stages.find(s => s.id === taskData.selectedStepId);
                if (singleStage && singleStage.type === 'AUTOMATED') stagesToRun.push(singleStage);
                break;
            case 'SINGLE_AGENT':
                const agent = agents.find(a => a.id === taskData.selectedAgentId);
                if(agent) {
                    stagesToRun.push({ id: 'single-agent', type: 'AUTOMATED', name: agent.name, directPrompt: agent.prompt });
                }
                break;
        }

        console.log(`[Legado Flow] Etapas para executar: ${stagesToRun.length}`);

        if (stagesToRun.length === 0 && taskData.automationType !== 'MANUAL') {
            console.log('[Legado Flow] Nenhuma etapa automatizada para executar. Concluindo.');
            await taskRef.update({ automationStatus: 'COMPLETED' });
            return { success: true, message: 'Nenhuma etapa automatizada para executar.' };
        }
        
        console.log('[Legado Flow] Atualizando status da tarefa para RUNNING.');
        await taskRef.update({ automationStatus: 'RUNNING', automationResults: [] });
        
        let currentInput = taskData.automationInput || taskData.title;

        for (const stage of stagesToRun) {
            console.log(`[Legado Flow] Executando etapa: ${stage.name}`);
            try {
              let stagePrompt = "";
              let automationSource: 'agents' | 'direct' = 'agents';

              if (stage.directPrompt) {
                  automationSource = 'direct';
              }
              
              if (automationSource === 'agents' && stage.agentIds && stage.agentIds.length > 0) {
                  stagePrompt = agents
                      .filter(a => stage.agentIds!.includes(a.id))
                      .map(a => a.prompt)
                      .join('\\n\\n---\\n\\n');
              } else if (automationSource === 'direct' && stage.directPrompt) {
                  stagePrompt = stage.directPrompt;
              }

              if (!stagePrompt) {
                console.log(`[Legado Flow] Etapa ${stage.name} pulada (sem prompt).`);
                continue;
              }

              const fullPrompt = `${stagePrompt}\\n\\nContexto Anterior: ${currentInput}`;
              console.log(`[Legado Flow] Enviando prompt para a IA para a etapa ${stage.name}.`);

              const llmResponse = await ai.generate({
                  model: getModel(),
                  prompt: fullPrompt,
              });

              console.log(`[Legado Flow] Resposta da IA recebida para a etapa ${stage.name}.`);
              const output = llmResponse.text;
              currentInput = output;
              
              const result: AutomationResult = {
                  stageId: stage.id!,
                  stageName: stage.name!,
                  output: output,
                  error: null,
                  completedAt: Timestamp.now(),
              };
              
              console.log(`[Legado Flow] Atualizando tarefa com resultado da etapa ${stage.name}.`);
              await taskRef.update({ 
                  automationResults: FieldValue.arrayUnion(result) 
              });
              console.log(`[Legado Flow] Tarefa atualizada com sucesso para a etapa ${stage.name}.`);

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
        console.log('[Legado Flow] Fluxo concluído com sucesso.');
        return { success: true, message: 'Automação concluída com sucesso.' };

    } catch (e: any) {
        const errorMessage = String(e.message || e);
        console.error("[Legado Flow] Erro fatal no fluxo:", errorMessage);
        
        if (taskRef) {
            console.log('[Legado Flow] Tentando registrar a falha fatal na tarefa.');
            const finalResult: Partial<AutomationResult> = {
                stageId: 'execution-error',
                stageName: 'Falha na Execução do Fluxo',
                output: '',
                error: errorMessage,
                completedAt: Timestamp.now(),
            };
            await taskRef.update({ 
                automationStatus: 'FAILED',
                automationResults: FieldValue.arrayUnion(finalResult),
            }).catch(updateErr => {
                console.error("[Legado Flow] FALHA AO ATUALIZAR A TAREFA COM O ERRO FATAL:", updateErr);
            });
        }
        return { success: false, message: errorMessage };
    }
  }
);
