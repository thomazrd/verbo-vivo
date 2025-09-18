import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';

/**
 * Ensures that the Firebase Admin SDK is initialized.
 * This function is idempotent and can be safely called multiple times.
 */
export function ensureFirebaseAdminInitialized() {
  if (!getApps().length) {
    try {
      console.log('[Firebase Admin] Initializing new Firebase Admin app...');
      admin.initializeApp({
        // Se as credenciais não forem fornecidas, o SDK tentará usar
        // as credenciais do ambiente (GOOGLE_APPLICATION_CREDENTIALS),
        // que é o ideal para ambientes de servidor como o Firebase/Google Cloud.
      });
      console.log('[Firebase Admin] Firebase Admin app initialized successfully.');
    } catch (error: any) {
      console.error('[Firebase Admin] Failed to initialize Firebase Admin app:', error);
      // Evita o erro "app already exists" em ambientes de desenvolvimento com hot-reload.
      if (!/already exists/.test(error.message)) {
        throw error; // Re-throw errors that are not about the app already existing
      }
    }
  } else {
    // console.log('[Firebase Admin] Firebase Admin app already exists.');
  }
}

// Chame a função uma vez no nível do módulo para garantir a inicialização na primeira importação.
// Isso é seguro por causa da verificação `getApps().length`.
ensureFirebaseAdminInitialized();

// Exporte os serviços que você vai usar.
const adminDb = admin.firestore();
const adminAuth = admin.auth();

// Named export for getFirestore
export function getAdminDb() {
    return adminDb;
}

// Named export for getAuth
export function getAdminAuth() {
    return adminAuth;
}
