
'use server';

/**
 * @fileOverview A Genkit flow to execute a Legado automation task.
 */

import { ai, getModel } from '@/ai/genkit';
import { z } from 'zod';
import { LegadoAgent, LegadoProcess, LegadoStage, LegadoTask } from '@/lib/types';
import { db } from '@/lib/firebase-admin'; // Use Admin SDK
import { Timestamp } from 'firebase-admin/firestore';

const AutomationInputSchema = z.object({
  uid: z.string(),
  boardId: z.string(),
  taskId: z.string(),
});
export type AutomationInput = z.infer<typeof AutomationInputSchema>;

const AutomationOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});
export type AutomationOutput = z.infer<typeof AutomationOutputSchema>;

export async function executeLegadoAutomation(input: AutomationInput): Promise<AutomationOutput> {
  return legadoAutomationFlow(input);
}


const legadoAutomationFlow = ai.defineFlow(
  {
    name: 'legadoAutomationFlow',
    inputSchema: AutomationInputSchema,
    outputSchema: AutomationOutputSchema,
  },
  async ({ uid, boardId, taskId }) => {
    
    const taskRef = db.doc(`legadoBoards/${boardId}/tasks/${taskId}`);

    try {
        await taskRef.update({ automationStatus: 'RUNNING', automationResults: [] });

        const taskDoc = await taskRef.get();
        if (!taskDoc.exists) throw new Error("Tarefa não encontrada.");
        const taskData = taskDoc.data() as LegadoTask;

        const boardDoc = await db.doc(`legadoBoards/${boardId}`).get();
        if (!boardDoc.exists || boardDoc.data()?.ownerId !== uid) throw new Error("Acesso ao quadro negado.");
        
        const processId = taskData.selectedProcessId || boardDoc.data()?.processId;
        if (!processId) throw new Error("ID do processo não encontrado.");
        
        const processDoc = await db.doc(`legadoProcesses/${processId}`).get();
        if (!processDoc.exists()) throw new Error("Processo de automação não encontrado.");
        const process = processDoc.data() as LegadoProcess;

        const allAgentIds = process.stages.flatMap(s => s.agentIds || []);
        if (taskData.selectedAgentId) allAgentIds.push(taskData.selectedAgentId);
        
        let agents: LegadoAgent[] = [];
        if (allAgentIds.length > 0) {
            const uniqueAgentIds = [...new Set(allAgentIds)];
            const agentRefs = uniqueAgentIds.map(id => db.doc(`legadoAgents/${id}`));
            if (agentRefs.length > 0) {
                const agentDocs = await db.getAll(...agentRefs);
                agents = agentDocs.map(d => ({id: d.id, ...d.data()} as LegadoAgent)).filter(a => a.name);
            }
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

        let currentInput = taskData.automationInput || taskData.title;
        let results = [];

        for (const stage of stagesToRun) {
            let stagePrompt = "";
            if (stage.agentIds && stage.agentIds.length > 0) {
                stagePrompt = agents
                    .filter(a => stage.agentIds!.includes(a.id))
                    .map(a => a.prompt)
                    .join('\\n\\n---\\n\\n');
            } else {
                stagePrompt = stage.directPrompt || "";
            }

            if (!stagePrompt) continue;

            const fullPrompt = `${stagePrompt}\\n\\nContexto Anterior: ${currentInput}`;
            const llmResponse = await ai.generate({
                model: getModel(),
                prompt: fullPrompt,
            });

            const output = llmResponse.text;
            currentInput = output;
            
            const result = {
                stageId: stage.id!,
                stageName: stage.name!,
                output: output,
                error: null,
                completedAt: Timestamp.now(),
            };
            results.push(result);
            
            await taskRef.update({ automationResults: results });
        }
        
        await taskRef.update({ automationStatus: 'COMPLETED' });
        return { success: true, message: 'Automação concluída com sucesso.' };

    } catch (error: any) {
        console.error("Erro ao executar automação:", error);
        await taskRef.update({ 
            automationStatus: 'FAILED',
            automationResults: [
                ...(taskData?.automationResults || []),
                {
                    stageId: 'error',
                    stageName: 'Falha na Execução',
                    output: '',
                    error: error.message,
                    completedAt: Timestamp.now(),
                }
            ]
        });
        return { success: false, message: error.message };
    }
  }
);
