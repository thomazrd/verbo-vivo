
'use server';

/**
 * @fileOverview A Genkit flow to execute a Legado automation task.
 */

import { ai, getModel } from '@/ai/genkit';
import { db } from '@/lib/firebase-admin';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import type { LegadoAgent, LegadoProcess, LegadoStage, LegadoTask, AutomationResult, LegadoAutomationInput, LegadoAutomationOutput } from '@/lib/types';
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
    
    let taskData: LegadoTask | null = null;
    const taskRef = db.doc(`legadoBoards/${boardId}/tasks/${taskId}`);

    try {
        const taskDoc = await taskRef.get();
        if (!taskDoc.exists) throw new Error("Tarefa não encontrada.");
        taskData = { id: taskDoc.id, ...taskDoc.data() } as LegadoTask;
        
        const boardDoc = await db.doc(`legadoBoards/${boardId}`).get();
        if (!boardDoc.exists() || boardDoc.data()!.ownerId !== uid) throw new Error("Acesso ao quadro negado.");
        
        const processId = taskData.selectedProcessId || boardDoc.data()!.processId;
        if (!processId) throw new Error("ID do processo não encontrado.");
        
        const processDoc = await db.doc(`legadoProcesses/${processId}`).get();
        if (!processDoc.exists()) throw new Error("Processo de automação não encontrado.");
        const process = processDoc.data() as LegadoProcess;

        const allAgentIds = process.stages.flatMap(s => s.agentIds || []);
        if (taskData.selectedAgentId) allAgentIds.push(taskData.selectedAgentId);
        
        let agents: LegadoAgent[] = [];
        const uniqueAgentIds = [...new Set(allAgentIds)];
        if (uniqueAgentIds.length > 0) {
            const agentRefs = uniqueAgentIds.map(id => db.doc(`legadoAgents/${id}`));
            const agentDocs = await db.getAll(...agentRefs);
            agents = agentDocs.map(d => ({id: d.id, ...d.data()} as LegadoAgent)).filter(a => a.name);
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

        if (stagesToRun.length === 0 && taskData.automationType !== 'MANUAL') {
            await taskRef.update({ automationStatus: 'COMPLETED' });
            return { success: true, message: 'Nenhuma etapa automatizada para executar.' };
        }
        
        await taskRef.update({ automationStatus: 'RUNNING', automationResults: [] });
        
        let currentInput = taskData.automationInput || taskData.title;

        for (const stage of stagesToRun) {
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

              if (!stagePrompt) continue;

              const fullPrompt = `${stagePrompt}\\n\\nContexto Anterior: ${currentInput}`;
              const llmResponse = await ai.generate({
                  model: getModel(),
                  prompt: fullPrompt,
              });

              const output = llmResponse.text;
              currentInput = output;
              
              const result: AutomationResult = {
                  stageId: stage.id!,
                  stageName: stage.name!,
                  output: output,
                  error: null,
                  completedAt: Timestamp.now(),
              };
              
              await taskRef.update({ 
                  automationResults: FieldValue.arrayUnion(result) 
              });

            } catch (stageError: any) {
                // If a stage fails, record it and stop the process.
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
                // Re-throw the error to be caught by the outer catch block
                throw new Error(`Falha na etapa '${stage.name}': ${errorResult.error}`);
            }
        }
        
        await taskRef.update({ automationStatus: 'COMPLETED' });
        return { success: true, message: 'Automação concluída com sucesso.' };

    } catch (e: any) {
        console.error("Erro ao executar automação:", e);
        const errorMessage = String(e);
        
        // Final fallback error recording
        if (taskRef && !taskData?.automationResults?.some(r => !!r.error)) {
             const finalResult: AutomationResult = {
                stageId: 'error',
                stageName: 'Falha na Execução',
                output: '',
                error: errorMessage,
                completedAt: Timestamp.now(),
            };
            await taskRef.update({ 
                automationStatus: 'FAILED',
                automationResults: FieldValue.arrayUnion(finalResult),
            });
        }
        return { success: false, message: errorMessage };
    }
  }
);
