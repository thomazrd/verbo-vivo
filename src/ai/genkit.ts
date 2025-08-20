
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {ModelReference} from 'genkit/model';
import * as admin from 'firebase-admin';

if (!admin.apps.length) {
    try {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
        databaseURL: `https://${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}.firebaseio.com`
      });
    } catch (error) {
      console.error('Firebase admin initialization error:', error);
    }
}

export const ai = genkit({
  plugins: [
    googleAI({
      apiVersion: 'v1beta',
      authPolicy: 'unsafe-no-auth',
      auth: {
        getGoogleAuth: async () =>
          (await admin.app().options.credential?.getAccessToken())
            ?.access_token!,
      },
    }),
  ],
});

/**
 * Gets the string reference for the Gemini model to be used.
 * Uses the model passed as an argument.
 * Defaults to 'gemini-1.5-flash' if not defined.
 * @returns {ModelReference<any>} The Genkit model reference.
 */
export function getModel(modelName?: string | null): ModelReference<any> {
  const name = modelName || 'gemini-1.5-flash';
  // Correct syntax for referencing a model in Genkit
  return `googleai/${name}` as ModelReference<any>;
}
