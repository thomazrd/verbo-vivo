
'use server';

/**
 * @fileOverview A robust and simplified flow for executing Legado automation tasks.
 * This implementation uses a single-prompt approach to ensure context integrity
 * and reliable multi-step processing by the AI model.
 */

import { ai } from '@/ai/genkit';
import { getModelAsync as getModel } from '@/ai/genkit';
import { getAdminDb } from '@/lib/firebase-admin';
import { Timestamp, FieldValue } from 'firebase-admin/firestore';
import {
  LegadoAgent,
  LegadoAutomationInput,
  LegadoAutomationInputSchema,
  LegadoAutomationOutput,
  LegadoAutomationOutputSchema,
  LegadoProcess,
  LegadoTask,
  AutomationResult,
} from '@/lib/types';
import { z } from 'zod';

/**
 * Main server action to trigger the Legado automation flow.
 * @param input The input containing user and task identifiers.
 * @returns A promise that resolves with the outcome of the automation.
 */
export async function executeLegadoAutomation(
  input: LegadoAutomationInput
): Promise<LegadoAutomationOutput> {
  const adminDb = getAdminDb();
  console.log(
    `[Legado Flow] Received request for boardId: ${input.boardId}, taskId: ${input.taskId}`
  );
  const taskRef = adminDb.doc(
    `legadoBoards/${input.boardId}/tasks/${input.taskId}`
  );

  try {
    console.log('[Legado Flow] STEP 1: Updating task status to RUNNING.');
    await taskRef.update({
      automationStatus: 'RUNNING',
      automationResults: [], // Clear previous results
    });

    console.log('[Legado Flow] STEP 2: Fetching all required documents.');
    const taskDoc = await taskRef.get();
    if (!taskDoc.exists) throw new Error('Task not found.');
    const taskData = taskDoc.data() as LegadoTask;

    const boardDoc = await adminDb
      .doc(`legadoBoards/${input.boardId}`)
      .get();
    if (!boardDoc.exists() || boardDoc.data()!.ownerId !== input.uid) {
      throw new Error('Board access denied.');
    }

    const processId =
      taskData.selectedProcessId || boardDoc.data()!.processId;
    if (!processId) throw new Error('Automation process ID not found.');

    const processDoc = await adminDb
      .doc(`legadoProcesses/${processId}`)
      .get();
    if (!processDoc.exists())
      throw new Error('Automation process definition not found.');
    const process = processDoc.data() as LegadoProcess;

    const agentIds = new Set(
      process.stages.flatMap((s) => s.agentIds || [])
    );
    if (taskData.selectedAgentId) agentIds.add(taskData.selectedAgentId);

    let agents: LegadoAgent[] = [];
    if (agentIds.size > 0) {
      const agentDocs = await adminDb
        .collection('legadoAgents')
        .where(adminDb.FieldPath.documentId(), 'in', Array.from(agentIds))
        .get();
      agents = agentDocs.docs.map(
        (d) => ({ id: d.id, ...d.data() }) as LegadoAgent
      );
    }
    console.log(
      `[Legado Flow] Fetched ${agents.length} agents for the process.`
    );

    let stagesToRun = [];
    switch (taskData.automationType) {
      case 'FULL_PROCESS':
        stagesToRun = process.stages.filter((s) => s.type === 'AUTOMATED');
        break;
      case 'SINGLE_STEP':
        const singleStep = process.stages.find(
          (s) => s.id === taskData.selectedStepId && s.type === 'AUTOMATED'
        );
        if (singleStep) stagesToRun.push(singleStep);
        break;
      case 'SINGLE_AGENT':
        const agent = agents.find((a) => a.id === taskData.selectedAgentId);
        if (agent)
          stagesToRun.push({
            id: 'single-agent',
            name: agent.name,
            type: 'AUTOMATED',
            agentIds: [agent.id],
            directPrompt: agent.prompt,
            webhookUrl: null,
          });
        break;
      default:
        console.log('[Legado Flow] Manual task type. No automation to run.');
        await taskRef.update({ automationStatus: 'COMPLETED' });
        return { success: true, message: 'Tarefa manual, nenhuma automação executada.' };
    }

    if (stagesToRun.length === 0) {
      console.log('[Legado Flow] No automated stages found to execute.');
      await taskRef.update({ automationStatus: 'COMPLETED' });
      return { success: true, message: 'Nenhuma etapa automatizada para executar.' };
    }
    console.log(
      `[Legado Flow] Identified ${stagesToRun.length} stages to run.`
    );

    // AI Execution
    console.log('[Legado Flow] STEP 3: Preparing and executing AI flow.');

    // Define the schema for the AI's output
    const StageOutputSchema = z.object({
      stageId: z.string(),
      stageName: z.string(),
      output: z.string(),
    });
    
    const AiFlowOutputSchema = z.object({
      results: z.array(StageOutputSchema),
    });

    const llmFlow = ai.defineFlow(
      {
        name: 'legadoSinglePromptFlow',
        inputSchema: z.any(),
        outputSchema: AiFlowOutputSchema,
      },
      async (input) => {
          
        const systemPrompt = `Você é um orquestrador de processos de IA. Sua missão é executar uma série de etapas em sequência.
        O resultado de cada etapa se torna o contexto para a próxima.
        Você deve fornecer uma resposta JSON contendo uma lista de resultados, um para cada etapa automatizada definida no prompt.`;

        // Build the detailed prompt with all context
        let detailedPrompt = `Tarefa Inicial: ${input.initialInput}\n\nProcesso a ser executado:\n`;
        let contextForNextStep = input.initialInput;

        stagesToRun.forEach((stage, index) => {
            let stageAgents = (stage.agentIds || []).map(id => agents.find(a => a.id === id)).filter(Boolean) as LegadoAgent[];
            
            detailedPrompt += `\n--- ETAPA ${index + 1}: ${stage.name} ---\n`;
            if (stageAgents.length > 0) {
                detailedPrompt += `Agentes nesta etapa: ${stageAgents.map(a => a.name).join(', ')}\n`;
                detailedPrompt += `Missão dos Agentes: ${stageAgents.map(a => a.prompt).join('\\n')}\n`;
            } else if (stage.directPrompt) {
                 detailedPrompt += `Missão Direta: ${stage.directPrompt}\n`;
            }
            detailedPrompt += `Contexto de Entrada para esta etapa: ${contextForNextStep}\n`;
            detailedPrompt += `Gere o resultado para a etapa "${stage.name}" (ID: ${stage.id}).\n`;
            contextForNextStep = `[Resultado da Etapa: ${stage.name}]`; // Placeholder for next step
        });

        const llmResponse = await ai.generate({
          model: await getModel(),
          system: systemPrompt,
          prompt: { text: detailedPrompt },
          output: { schema: AiFlowOutputSchema },
          config: { temperature: 0.5 },
        });

        return llmResponse.output!;
      }
    );

    const initialInput = taskData.automationInput || taskData.title;
    const aiResult = await llmFlow({ initialInput });

    if (!aiResult || !aiResult.results) {
        throw new Error("A IA não retornou um resultado válido.");
    }
    
    console.log(`[Legado Flow] STEP 4: AI processing complete. Received ${aiResult.results.length} results.`);
    
    const finalResults: AutomationResult[] = aiResult.results.map(res => ({
        ...res,
        error: null,
        completedAt: Timestamp.now(),
    }));

    await taskRef.update({
      automationResults: finalResults,
      automationStatus: 'COMPLETED',
    });

    console.log('[Legado Flow] SUCCESS: Flow completed and task updated.');
    return { success: true, message: 'Automação concluída com sucesso.' };

  } catch (e: any) {
    console.error('[Legado Flow] FATAL ERROR:', e.stack);
    const errorMessage = String(e.message || e);
    await taskRef.update({
        automationStatus: 'FAILED',
        automationResults: FieldValue.arrayUnion({
            stageId: 'execution-error',
            stageName: 'Falha na Execução do Fluxo',
            output: '',
            error: errorMessage,
            completedAt: Timestamp.now(),
        }),
    }).catch(updateErr => console.error('[Legado Flow] FAILED TO UPDATE TASK WITH FATAL ERROR:', updateErr));

    return { success: false, message: errorMessage };
  }
}
