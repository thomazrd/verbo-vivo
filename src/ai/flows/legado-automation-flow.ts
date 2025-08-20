
'use server';

/**
 * @fileOverview A Genkit flow to execute Legado automation tasks.
 */

import { ai, getModel } from '@/ai/genkit';
import { z } from 'zod';
import { LegadoAutomationInputSchema, LegadoAutomationOutputSchema, LegadoAgent, LegadoProcess, LegadoTask, AutomationResult } from '@/lib/types';
import type { LegadoAutomationInput, LegadoAutomationOutput } from '@/lib/types';
import { db } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

export async function executeLegadoAutomationFlow(input: LegadoAutomationInput): Promise<LegadoAutomationOutput> {
  return legadoAutomationFlow(input);
}

const legadoAutomationFlow = ai.defineFlow(
  {
    name: 'legadoAutomationFlow',
    inputSchema: LegadoAutomationInputSchema,
    outputSchema: LegadoAutomationOutputSchema,
  },
  async ({ uid, boardId, taskId }) => {
    
    const taskRef = db.doc(`legadoBoards/${boardId}/tasks/${taskId}`);
    
    try {
        await taskRef.update({ automationStatus: 'PENDING', automationResults: [] });

        const taskDoc = await taskRef.get();
        if (!taskDoc.exists) throw new Error("Tarefa não encontrada.");
        const taskData = taskDoc.data() as LegadoTask;

        const boardDoc = await db.doc(`legadoBoards/${boardId}`);
        const boardSnap = await boardDoc.get();
        if (!boardSnap.exists || boardSnap.data()?.ownerId !== uid) throw new Error("Acesso ao quadro negado.");
        
        const processId = taskData.selectedProcessId || boardSnap.data()?.processId;
        if (!processId) throw new Error("ID do processo não encontrado no quadro ou na tarefa.");
        
        const processDoc = await db.doc(`legadoProcesses/${processId}`).get();
        if (!processDoc.exists) throw new Error("Processo de automação não encontrado.");
        const process = processDoc.data() as LegadoProcess;

        // Fetch all agents that might be needed in one go
        const agentIdsInProcess = process.stages.flatMap((s: any) => s.agentIds || []);
        if (taskData.selectedAgentId) agentIdsInProcess.push(taskData.selectedAgentId);
        
        let agents: LegadoAgent[] = [];
        if (agentIdsInProcess.length > 0) {
            const agentRefs = [...new Set(agentIdsInProcess)].map(id => db.doc(`legadoAgents/${id}`));
            if (agentRefs.length > 0) {
              const agentDocs = await db.getAll(...agentRefs);
              agents = agentDocs.map(d => ({id: d.id, ...d.data()} as LegadoAgent)).filter(a => a.name);
            }
        }
        
        let stagesToRun = [];
        switch(taskData.automationType) {
            case 'FULL_PROCESS':
                stagesToRun = process.stages.filter(s => s.type === 'AUTOMATED');
                break;
            case 'SINGLE_STEP':
                const stage = process.stages.find((s:any) => s.id === taskData.selectedStepId);
                if (stage && stage.type === 'AUTOMATED') stagesToRun.push(stage);
                break;
            case 'SINGLE_AGENT':
                const agent = agents.find(a => a.id === taskData.selectedAgentId);
                if (agent) stagesToRun.push({ id: 'single-agent', type: 'AUTOMATED', name: agent.name, directPrompt: agent.prompt, agentIds: [] });
                break;
            default:
                 stagesToRun = [];
        }
        
        if (stagesToRun.length === 0) {
             await taskRef.update({ automationStatus: 'COMPLETED' });
             return { success: true, message: "Nenhuma etapa automatizada para executar." };
        }

        await taskRef.update({ automationStatus: 'RUNNING' });

        let currentInput = taskData.automationInput || taskData.title;
        
        for (const stage of stagesToRun) {
            let stagePrompt = "";
            let output = "";
            let errorResult: string | null = null;
            
            try {
                if (stage.agentIds?.length > 0) {
                    const stageAgents = agents.filter(a => stage.agentIds.includes(a.id));
                    stagePrompt = stageAgents.map(a => a.prompt).join('\\n\\n---\\n\\n');
                } else {
                    stagePrompt = stage.directPrompt || "";
                }

                if (!stagePrompt) continue;

                const fullPrompt = `${stagePrompt}\\n\\nContexto Anterior: ${currentInput}`;
                
                const llmResponse = await ai.generate({
                    model: getModel(), // Uses default model for now
                    prompt: fullPrompt,
                });

                output = llmResponse.text();
                currentInput = output; // Output of this stage is input for the next
            } catch (err: any) {
                console.error(`Error in stage ${stage.name}:`, err);
                errorResult = err.message || "A IA falhou em processar esta etapa.";
                output = "ERRO";
                await taskRef.update({ automationStatus: 'FAILED' });
            }

            const result: AutomationResult = {
                stageId: stage.id,
                stageName: stage.name || 'Agente Único',
                output,
                error: errorResult,
                completedAt: FieldValue.serverTimestamp(),
            };
            
            await taskRef.update({ automationResults: FieldValue.arrayUnion(result) });
            
            // If one step fails, stop the entire process.
            if(errorResult) {
                return { success: false, message: `O processo falhou na etapa: ${stage.name}.` };
            }
        }
        
        await taskRef.update({ automationStatus: 'COMPLETED' });
        return { success: true, message: "Processo de automação concluído." };

    } catch (error: any) {
        console.error("Erro ao executar automação:", error);
        await taskRef.update({ automationStatus: 'FAILED', automationResults: FieldValue.arrayUnion({ stageId: 'SETUP', stageName: 'Setup Inicial', output: '', error: error.message, completedAt: FieldValue.serverTimestamp() }) });
        return { success: false, message: error.message || "Ocorreu um erro interno." };
    }
  }
);
