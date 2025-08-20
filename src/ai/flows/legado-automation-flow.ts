
'use server';

/**
 * @fileOverview A Genkit flow to execute a Legado automation task.
 * This flow orchestrates the entire automation process, from single steps to full process execution.
 */

import { ai, getModel } from '@/ai/genkit';
import { adminDb, ensureFirebaseAdminInitialized } from '@/lib/firebase-admin';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { LegadoAutomationInputSchema, LegadoAutomationOutputSchema, type LegadoAgent, type LegadoAutomationInput, type LegadoAutomationOutput, type LegadoProcess, type LegadoStage, type LegadoTask, type AutomationResult } from '@/lib/types';


/**
 * Main server action to trigger the Legado automation flow.
 * @param input The input containing user and task identifiers.
 * @returns A promise that resolves with the outcome of the automation.
 */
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
    
    ensureFirebaseAdminInitialized();
    const taskRef = adminDb.doc(`legadoBoards/${boardId}/tasks/${taskId}`);
    
    try {
        await taskRef.update({ automationStatus: 'RUNNING', automationResults: [] });

        const taskDoc = await taskRef.get();
        if (!taskDoc.exists) {
            throw new Error("Task not found.");
        }
        const taskData = { id: taskDoc.id, ...taskDoc.data() } as LegadoTask;
      
        const boardDoc = await adminDb.doc(`legadoBoards/${boardId}`).get();
        if (!boardDoc.exists() || boardDoc.data()!.ownerId !== uid) {
          throw new Error("Board access denied.");
        }
      
        const processId = taskData.selectedProcessId || boardDoc.data()!.processId;
        if (!processId) {
          throw new Error("Automation process ID not found.");
        }
        
        const processDoc = await adminDb.doc(`legadoProcesses/${processId}`).get();
        if (!processDoc.exists()) {
          throw new Error("Automation process not found.");
        }
        const process = processDoc.data() as LegadoProcess;

        const allAgentIds = [...new Set(process.stages.flatMap(s => s.agentIds || []))];
        if (taskData.selectedAgentId) allAgentIds.push(taskData.selectedAgentId);
        let agents: LegadoAgent[] = [];
        if (allAgentIds.length > 0) {
            const agentDocs = await adminDb.collection('legadoAgents').where(adminDb. FieldPath.documentId(), 'in', allAgentIds).get();
            agents = agentDocs.docs.map(d => ({id: d.id, ...d.data()}) as LegadoAgent);
        }

        let stagesToRun: Partial<LegadoStage>[] = [];
        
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

        if (stagesToRun.length === 0 && taskData.automationType !== 'MANUAL') {
            await taskRef.update({ automationStatus: 'COMPLETED' });
            return { success: true, message: 'No automated steps to execute.' };
        }

        let currentInput = taskData.automationInput || taskData.title;

        for (const stage of stagesToRun) {
            try {
              let stagePrompt = "";
              if (stage.agentIds && stage.agentIds.length > 0) {
                stagePrompt = agents
                    .filter(a => stage.agentIds!.includes(a.id))
                    .map(a => a.prompt)
                    .join('\\n\\n---\\n\\n');
              } else if (stage.directPrompt) {
                stagePrompt = stage.directPrompt;
              }
    
              if (!stagePrompt) {
                continue;
              }
    
              const fullPrompt = `Contexto Anterior: ${currentInput}\\n\\n---\\n\\nSua Missão: ${stagePrompt}`;
              
              const llmResponse = await ai.generate({ model: getModel(), prompt: fullPrompt });
              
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
                throw new Error(`Execution failed in stage '${stage.name}': ${errorResult.error}`);
            }
        }
      
        await taskRef.update({ automationStatus: 'COMPLETED' });
        return { success: true, message: 'Automation completed successfully.' };

    } catch (e: any) {
        const errorMessage = String(e.message || e);
        if (taskRef) {
            await taskRef.update({ 
                automationStatus: 'FAILED',
                automationResults: FieldValue.arrayUnion({
                    stageId: 'execution-error',
                    stageName: 'Flow Execution Failed',
                    output: '',
                    error: errorMessage,
                    completedAt: Timestamp.now(),
                }),
            }).catch(updateErr => {
                console.error("[Legado Flow] FAILED TO UPDATE TASK WITH FATAL ERROR:", updateErr);
            });
        }

        return { success: false, message: errorMessage };
    }
  }
);
