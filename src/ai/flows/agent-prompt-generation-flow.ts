
'use server';

/**
 * @fileOverview Generates a detailed prompt for an AI agent based on a given role.
 */

import { ai } from '../genkit';
import { getModelAsync as getModel } from '../genkit';
import { z } from 'zod';

const GenerateAgentPromptInputSchema = z.object({
  role: z.string().describe('The role or name of the agent, e.g., "Business Analyst".'),
  model: z.string().optional().describe("The AI model to use."),
  language: z.string().optional().describe('The language code for the response (e.g., "pt", "en").'),
});

type GenerateAgentPromptInput = z.infer<typeof GenerateAgentPromptInputSchema>;

const GenerateAgentPromptOutputSchema = z.object({
  prompt: z.string().describe('The generated detailed prompt for the agent.'),
});

type GenerateAgentPromptOutput = z.infer<typeof GenerateAgentPromptOutputSchema>;

export async function generateAgentPrompt(input: GenerateAgentPromptInput): Promise<GenerateAgentPromptOutput> {
  return generateAgentPromptFlow(input);
}

const generateAgentPromptFlow = ai.defineFlow(
  {
    name: 'generateAgentPromptFlow',
    inputSchema: GenerateAgentPromptInputSchema,
    outputSchema: GenerateAgentPromptOutputSchema,
  },
  async (input) => {
    const systemPrompt = `You are an expert in creating effective AI prompts. Based on the following agent role, generate a detailed and robust prompt for a large language model. 
    The prompt should clearly define the agent's persona, capabilities, limitations, and expected output format. 
    It should be written in the first person from the perspective of the AI being instructed. Respond in the requested language.
    Language: ${input.language || 'pt-BR'}`;

    const llmResponse = await ai.generate({
      model: await getModel(input.model),
      system: systemPrompt,
      prompt: `Generate a prompt for an agent with the role: "${input.role}"`,
      config: { temperature: 0.7 },
    });

    const promptText = llmResponse.text;
    if (!promptText) {
      throw new Error('A IA não conseguiu gerar um prompt.');
    }

    return { prompt: promptText };
  }
);
