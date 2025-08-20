// src/lib/firebase-admin.ts
import 'server-only';
import * as admin from 'firebase-admin';

// Guardião para garantir que a inicialização ocorra apenas uma vez.
let isInitialized = false;

// Função exportada para garantir que o Firebase Admin esteja pronto.
export function ensureFirebaseAdmin() {
  if (isInitialized) {
    return;
  }
  
  // Verifica se já existe uma app padrão para evitar erros de reinicialização.
  if (admin.apps.length === 0) {
    try {
      console.log("Inicializando Firebase Admin SDK...");
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
        databaseURL: `https://${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}.firebaseio.com`
      });
      console.log("Firebase Admin SDK inicializado com sucesso.");
      isInitialized = true;
    } catch (error: any) {
      console.error('Falha na inicialização do Firebase Admin SDK:', error.message);
      // Lança o erro para interromper a execução se a inicialização falhar.
      throw new Error("Não foi possível inicializar a conexão segura com o servidor. " + error.message);
    }
  } else {
    // Se já estiver inicializado por outro processo, apenas marcamos como pronto.
    isInitialized = true;
  }
}

// Exporta as instâncias dos serviços para serem usadas após a garantia de inicialização.
// Acessar estas variáveis antes de chamar ensureFirebaseAdmin() pode causar erros.
export const adminDb = admin.firestore();
export const adminAuth = admin.auth();
export const adminApp = admin.apps.length > 0 ? admin.apps[0]! : undefined;
