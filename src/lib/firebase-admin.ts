
// src/lib/firebase-admin.ts
import 'server-only';
import * as admin from 'firebase-admin';

export function ensureFirebaseAdminInitialized() {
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
    } catch (error: any) {
      console.error('Firebase Admin SDK initialization failure:', error.message);
    }
  }
}

// Chame a função para garantir a inicialização no carregamento inicial do módulo,
// mas a chamada dentro do fluxo garante que ela ocorra antes de qualquer uso.
ensureFirebaseAdminInitialized();

export const adminDb = admin.firestore();
export const adminAuth = admin.auth();
export const adminApp = admin.apps.length > 0 ? admin.apps[0]! : undefined;
