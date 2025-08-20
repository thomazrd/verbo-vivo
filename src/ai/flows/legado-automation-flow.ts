
'use server';

/**
 * @fileOverview A Genkit flow to execute a single step of a Legado automation task.
 */

import { ai, getModel } from '@/ai/genkit';
import { z } from 'zod';
import { LegadoAgent, LegadoProcess, LegadoStage, LegadoTask } from '@/lib/types';
import { db } from '@/lib/firebase-admin';
import { Timestamp } from 'firebase-admin/firestore';

const SingleStepInputSchema = z.object({
  uid: z.string(),
  boardId: z.string(),
  taskId: z.string(),
  stageId: z.string(),
  previousStepOutput: z.string().optional().nullable(),
});
export type SingleStepInput = z.infer<typeof SingleStepInputSchema>;

const SingleStepOutputSchema = z.object({
  success: z.boolean(),
  output: z.string().nullable(),
  error: z.string().nullable(),
});
export type SingleStepOutput = z.infer<typeof SingleStepOutputSchema>;


export async function executeLegadoSingleStep(input: SingleStepInput): Promise<SingleStepOutput> {
  return legadoSingleStepFlow(input);
}


const legadoSingleStepFlow = ai.defineFlow(
  {
    name: 'legadoSingleStepFlow',
    inputSchema: SingleStepInputSchema,
    outputSchema: SingleStepOutputSchema,
  },
  async ({ uid, boardId, taskId, stageId, previousStepOutput }) => {
    let taskData: LegadoTask | null = null;
    const taskRef = db.doc(`legadoBoards/${boardId}/tasks/${taskId}`);

    try {
        const taskDoc = await taskRef.get();
        if (!taskDoc.exists()) throw new Error("Tarefa não encontrada.");
        taskData = taskDoc.data() as LegadoTask;

        const boardDoc = db.doc(`legadoBoards/${boardId}`);
        const boardSnap = await boardDoc.get();
        if (!boardSnap.exists() || boardSnap.data()?.ownerId !== uid) throw new Error("Acesso ao quadro negado.");
        
        const processId = taskData.selectedProcessId || boardSnap.data()?.processId;
        if (!processId) throw new Error("ID do processo não encontrado.");
        
        const processDoc = await db.doc(`legadoProcesses/${processId}`).get();
        if (!processDoc.exists()) throw new Error("Processo de automação não encontrado.");
        const process = processDoc.data() as LegadoProcess;

        const stage = process.stages.find(s => s.id === stageId);
        if (!stage) throw new Error("Etapa do processo não encontrada.");

        if (stage.type !== 'AUTOMATED') {
            return { success: true, output: "Etapa manual pulada.", error: null };
        }

        const agentIdsInStage = stage.agentIds || [];
        let agents: LegadoAgent[] = [];
        if (agentIdsInStage.length > 0) {
            const agentRefs = agentIdsInStage.map(id => db.doc(`legadoAgents/${id}`));
            const agentDocs = await db.getAll(...agentRefs);
            agents = agentDocs.map(d => ({id: d.id, ...d.data()} as LegadoAgent)).filter(a => a.name);
        }

        let stagePrompt = "";
        if (agents.length > 0) {
            stagePrompt = agents.map(a => a.prompt).join('\n\n---\n\n');
        } else {
            stagePrompt = stage.directPrompt || "";
        }

        if (!stagePrompt) {
            return { success: true, output: "Nenhum prompt configurado para esta etapa.", error: null };
        }

        const currentInput = previousStepOutput || taskData.automationInput || taskData.title;
        const fullPrompt = `${stagePrompt}\n\nContexto Anterior: ${currentInput}`;
        
        const llmResponse = await ai.generate({
            model: getModel(), // Uses default model
            prompt: fullPrompt,
        });

        const output = llmResponse.text;
        
        const existingResults = taskData.automationResults || [];
        
        await taskRef.update({
             automationResults: [...existingResults, {
                stageId: stage.id,
                stageName: stage.name,
                output: output,
                error: null,
                completedAt: Timestamp.now(),
            }]
        });

        return { success: true, output, error: null };

    } catch (error: any) {
        console.error("Erro ao executar etapa da automação:", error);
        
        // Log the error back to the task document
        if (taskRef) {
            const existingResults = taskData?.automationResults || [];
            await taskRef.update({
                automationStatus: 'FAILED',
                automationResults: [...existingResults, {
                    stageId: stageId,
                    stageName: 'Erro na Etapa',
                    output: '',
                    error: error.message,
                    completedAt: Timestamp.now(),
                }]
            });
        }
        
        return { success: false, output: null, error: error.message };
    }
  }
);
