
'use server';

import { genkit } from 'genkit';
import { googleAI, GoogleAIApi, Part } from '@genkit-ai/googleai';
import { ModelReference } from 'genkit/model';
import { getFirestore } from '@/lib/firebase-admin';

export const ai = genkit({
  plugins: [
    googleAI({
      apiVersion: 'v1beta',
    }),
  ],
  logLevel: 'debug',
  enableTracingAndMetrics: true,
});

/**
 * Gets the string reference for the Gemini model to be used.
 * Uses the model passed as an argument.
 * Defaults to 'gemini-1.5-flash' if not defined.
 * @returns {ModelReference<any>} The Genkit model reference.
 */
function getModel(modelName?: string | null): ModelReference<any> {
  const name = modelName || 'gemini-1.5-flash';
  // Correct syntax for referencing a model in Genkit
  return `googleai/${name}` as ModelReference<any>;
}

// Export the getModel function again, but as async to comply with 'use server'
export async function getModelAsync(modelName?: string | null): Promise<ModelReference<any>> {
    return getModel(modelName);
}
