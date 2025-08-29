
'use server';

/**
 * @fileOverview An AI flow to analyze news articles.
 * - generatePrerequisites: Extracts key concepts needed to understand an article.
 * - explainPrerequisite: Explains a specific concept within the context of the article.
 */

import { ai } from '@/ai/genkit';
import { getModelAsync as getModel } from '@/ai/genkit';
import { z } from 'zod';

// --- Generate Prerequisites Flow ---

const GeneratePrerequisitesInputSchema = z.object({
  articleText: z.string().describe("The full text content of the news article."),
});

const GeneratePrerequisitesOutputSchema = z.object({
  prerequisites: z.array(z.string()).describe("A list of key terms, concepts, or prior events a reader needs to know to fully understand the article."),
});

type GeneratePrerequisitesInput = z.infer<typeof GeneratePrerequisitesInputSchema>;
type GeneratePrerequisitesOutput = z.infer<typeof GeneratePrerequisitesOutputSchema>;

export async function generatePrerequisites(input: GeneratePrerequisitesInput): Promise<GeneratePrerequisitesOutput> {
  const flow = ai.defineFlow(
    {
      name: 'generatePrerequisitesFlow',
      inputSchema: GeneratePrerequisitesInputSchema,
      outputSchema: GeneratePrerequisitesOutputSchema,
    },
    async (input) => {
      const prompt = ai.definePrompt({
          name: 'generatePrerequisitesPrompt',
          input: { schema: GeneratePrerequisitesInputSchema },
          output: { schema: GeneratePrerequisitesOutputSchema },
          system: `Você é um especialista em análise de contexto e pré-requisitos de conhecimento. Sua tarefa é ler o texto de um artigo e identificar uma lista de conceitos, termos, pessoas ou eventos passados que são essenciais para um leigo entender completamente o artigo. A lista deve ser concisa e direto ao ponto.`,
          prompt: `Analise o seguinte texto e liste os pré-requisitos para seu entendimento:\n\n---\n\n{{articleText}}\n\n---`,
      });
      const { output } = await prompt(input, { model: await getModel() });
      if (!output) {
          throw new Error("A IA não conseguiu gerar os pré-requisitos.");
      }
      return output;
    }
  );
  return flow(input);
}


// --- Explain Prerequisite Flow ---

const ExplainPrerequisiteInputSchema = z.object({
  prerequisite: z.string().describe("The specific concept or term to be explained."),
  articleText: z.string().describe("The full text of the article for context."),
});

const ExplainPrerequisiteOutputSchema = z.object({
  explanation: z.string().describe("A clear and concise explanation of the prerequisite, tailored to its relevance in the provided article."),
});

type ExplainPrerequisiteInput = z.infer<typeof ExplainPrerequisiteInputSchema>;
type ExplainPrerequisiteOutput = z.infer<typeof ExplainPrerequisiteOutputSchema>;

export async function explainPrerequisite(input: ExplainPrerequisiteInput): Promise<ExplainPrerequisiteOutput> {
  const flow = ai.defineFlow(
    {
      name: 'explainPrerequisiteFlow',
      inputSchema: ExplainPrerequisiteInputSchema,
      outputSchema: ExplainPrerequisiteOutputSchema,
    },
    async (input) => {
      const prompt = ai.definePrompt({
        name: 'explainPrerequisitePrompt',
        input: { schema: ExplainPrerequisiteInputSchema },
        output: { schema: ExplainPrerequisiteOutputSchema },
        system: `Você é um professor didático. Sua tarefa é explicar um conceito específico (o pré-requisito) de forma simples e clara. É crucial que você use o contexto do artigo fornecido para tornar a explicação relevante e fácil de entender.`,
        prompt: `Pré-requisito a ser explicado: "{{prerequisite}}"\n\nContexto do artigo onde ele aparece:\n\n---\n\n{{articleText}}\n\n---`,
      });
       const { output } = await prompt(input, { model: await getModel() });
       if (!output) {
           throw new Error("A IA não conseguiu gerar a explicação.");
       }
       return output;
    }
  );
  return flow(input);
}
