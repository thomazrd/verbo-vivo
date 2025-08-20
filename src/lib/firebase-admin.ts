
// src/lib/firebase-admin.ts
import 'server-only';
import * as admin from 'firebase-admin';

// Reconfigurado para usar credenciais explícitas, resolvendo conflitos de token
// em ambientes de servidor Next.js/Genkit.
if (!admin.apps.length) {
  try {
    // Usar credenciais de variáveis de ambiente para garantir consistência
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

const db = admin.firestore();
const auth = admin.auth();
const adminApp = admin.app();

export { db, auth, adminApp };
