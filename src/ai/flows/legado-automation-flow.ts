
'use server';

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
  LegadoStage,
  LegadoTask,
  AutomationResult,
} from '@/lib/types';
import { defineFlow, runFlow } from 'genkit';

/**
 * Main server action to trigger the Legado automation flow.
 * @param input The input containing user and task identifiers.
 * @returns A promise that resolves with the outcome of the automation.
 */
export async function executeLegadoAutomation(
  input: LegadoAutomationInput
): Promise<LegadoAutomationOutput> {
  return runFlow(legadoAutomationFlow, input);
}

const legadoAutomationFlow = defineFlow(
  {
    name: 'legadoAutomationFlow',
    inputSchema: LegadoAutomationInputSchema,
    outputSchema: LegadoAutomationOutputSchema,
  },
  async ({ uid, boardId, taskId }) => {
    console.log(
      `[Legado Flow] Starting flow for boardId: ${boardId}, taskId: ${taskId}`
    );
    const adminDb = getAdminDb();
    const taskRef = adminDb.doc(`legadoBoards/${boardId}/tasks/${taskId}`);

    try {
      console.log('[Legado Flow] Updating task status to RUNNING.');
      await taskRef.update({
        automationStatus: 'RUNNING',
        automationResults: [],
      });

      console.log(
        `[Legado Flow] Fetching task document from path: ${taskRef.path}`
      );
      const taskDoc = await taskRef.get();
      if (!taskDoc.exists) {
        console.error('[Legado Flow] ERROR: Task document not found.');
        throw new Error('Task not found.');
      }
      const taskData = { id: taskDoc.id, ...taskDoc.data() } as LegadoTask;
      console.log('[Legado Flow] Task data fetched successfully.', taskData);

      console.log(
        `[Legado Flow] Fetching board document from path: legadoBoards/${boardId}`
      );
      const boardDoc = await adminDb.doc(`legadoBoards/${boardId}`).get();
      if (!boardDoc.exists() || boardDoc.data()!.ownerId !== uid) {
        console.error(
          `[Legado Flow] ERROR: Board access denied. Board exists: ${boardDoc.exists()}, Owner matches: ${
            boardDoc.data()?.ownerId === uid
          }`
        );
        throw new Error('Board access denied.');
      }
      console.log('[Legado Flow] Board data fetched successfully.');

      const processId = taskData.selectedProcessId || boardDoc.data()!.processId;
      if (!processId) {
        console.error(
          '[Legado Flow] ERROR: Automation process ID not found in task or board.'
        );
        throw new Error('Automation process ID not found.');
      }

      console.log(
        `[Legado Flow] Fetching process document from path: legadoProcesses/${processId}`
      );
      const processDoc = await adminDb.doc(`legadoProcesses/${processId}`).get();
      if (!processDoc.exists()) {
        console.error(
          `[Legado Flow] ERROR: Automation process with ID ${processId} not found.`
        );
        throw new Error('Automation process not found.');
      }
      const process = processDoc.data() as LegadoProcess;
      console.log('[Legado Flow] Process data fetched successfully.');

      const allAgentIds = [
        ...new Set(process.stages.flatMap((s) => s.agentIds || [])),
      ];
      if (taskData.selectedAgentId) allAgentIds.push(taskData.selectedAgentId);

      console.log('[Legado Flow] Determined all agent IDs:', allAgentIds);
      let agents: LegadoAgent[] = [];
      if (allAgentIds.length > 0) {
        console.log('[Legado Flow] Fetching agent documents.');
        const agentDocs = await adminDb
          .collection('legadoAgents')
          .where(adminDb.FieldPath.documentId(), 'in', allAgentIds)
          .get();
        agents = agentDocs.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as LegadoAgent[];
        console.log(
          '[Legado Flow] Agents fetched:',
          agents.map((a) => a.name)
        );
      }

      let stagesToRun: Partial<LegadoStage>[] = [];

      switch (taskData.automationType) {
        case 'FULL_PROCESS':
          stagesToRun = process.stages.filter((s) => s.type === 'AUTOMATED');
          break;
        case 'SINGLE_STEP':
          const singleStage = process.stages.find(
            (s) => s.id === taskData.selectedStepId
          );
          if (singleStage && singleStage.type === 'AUTOMATED')
            stagesToRun.push(singleStage);
          break;
        case 'SINGLE_AGENT':
          const agent = agents.find((a) => a.id === taskData.selectedAgentId);
          if (agent)
            stagesToRun.push({
              id: 'single-agent',
              name: agent.name,
              type: 'AUTOMATED',
              agentIds: [agent.id],
            });
          break;
      }

      if (stagesToRun.length === 0 && taskData.automationType !== 'MANUAL') {
        console.log('[Legado Flow] No automated steps to execute. Completing task.');
        await taskRef.update({ automationStatus: 'COMPLETED' });
        return { success: true, message: 'No automated steps to execute.' };
      }
      console.log(
        '[Legado Flow] Stages to run:',
        stagesToRun.map((s) => s.name)
      );

      let currentInput = taskData.automationInput || taskData.title;

      for (const stage of stagesToRun) {
        console.log(`[Legado Flow] --- Starting Stage: ${stage.name} ---`);
        try {
          let stagePrompt = '';
          if (stage.agentIds && stage.agentIds.length > 0) {
            stagePrompt = agents
              .filter((a) => stage.agentIds!.includes(a.id))
              .map((a) => a.prompt)
              .join('\\n\\n---\\n\\n');
            console.log(
              `[Legado Flow] Stage uses ${stage.agentIds.length} agents.`
            );
          } else if (stage.directPrompt) {
            stagePrompt = stage.directPrompt;
            console.log('[Legado Flow] Stage uses a direct prompt.');
          }

          if (!stagePrompt) {
            console.log(
              `[Legado Flow] Stage '${stage.name}' has no prompt. Skipping.`
            );
            continue;
          }

          const fullPrompt = `Contexto Anterior: ${currentInput}\\n\\n---\\n\\nSua Missão: ${stagePrompt}`;
          console.log(
            '[Legado Flow] Composed prompt for AI (first 100 chars):',
            fullPrompt.substring(0, 100) + '...'
          );

          const llmResponse = await ai.generate({
            model: await getModel(),
            prompt: { text: fullPrompt },
          });
          console.log('[Legado Flow] AI response received.');

          const output = llmResponse.text;
          console.log('[Legado Flow] Extracted output from AI.');

          currentInput = output;

          const result: AutomationResult = {
            stageId: stage.id!,
            stageName: stage.name!,
            output: output,
            error: null,
            completedAt: Timestamp.now(),
          };

          console.log(
            `[Legado Flow] Updating task with result for stage '${stage.name}'.`
          );
          await taskRef.update({
            automationResults: FieldValue.arrayUnion(result),
          });
        } catch (stageError: any) {
          console.error(
            `[Legado Flow] FATAL ERROR in stage '${stage.name}':`,
            stageError
          );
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
          throw new Error(
            `Execution failed in stage '${stage.name}': ${errorResult.error}`
          );
        }
        console.log(`[Legado Flow] --- Finished Stage: ${stage.name} ---`);
      }

      console.log(
        '[Legado Flow] All stages completed. Updating task status to COMPLETED.'
      );
      await taskRef.update({ automationStatus: 'COMPLETED' });
      return { success: true, message: 'Automation completed successfully.' };
    } catch (e: any) {
      console.error(
        '[Legado Flow] A fatal, uncaught error occurred in the flow:',
        e
      );
      const errorMessage = String(e.message || e);
      if (taskRef) {
        console.log(
          '[Legado Flow] Attempting to update task with FAILED status due to fatal error.'
        );
        await taskRef
          .update({
            automationStatus: 'FAILED',
            automationResults: FieldValue.arrayUnion({
              stageId: 'execution-error',
              stageName: 'Flow Execution Failed',
              output: '',
              error: errorMessage,
              completedAt: Timestamp.now(),
            }),
          })
          .catch((updateErr) => {
            console.error(
              '[Legado Flow] FAILED TO UPDATE TASK WITH FATAL ERROR:',
              updateErr
            );
          });
      }

      return { success: false, message: errorMessage };
    }
  }
);
