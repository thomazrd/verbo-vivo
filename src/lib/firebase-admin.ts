
import * as admin from 'firebase-admin';

// This function is the single source of truth for initialization.
function ensureFirebaseAdminInitialized() {
  console.log('[Firebase Admin] ensureFirebaseAdminInitialized called.');
  if (admin.apps.length > 0) {
    console.log('[Firebase Admin] Firebase Admin SDK already initialized.');
    return;
  }
  try {
    console.log('[Firebase Admin] Initializing Firebase Admin SDK...');
    admin.initializeApp();
    console.log('[Firebase Admin] Firebase Admin SDK Initialized successfully.');
  } catch (error: any) {
    console.error('[Firebase Admin] Firebase Admin SDK initialization failure:', error);
    // We are not re-throwing the error to prevent app crashes on load,
    // but initialization will be retried on next call.
  }
}

// Export a getter function for Firestore which ensures initialization first.
export function getAdminDb() {
  console.log('[Firebase Admin] getAdminDb() called.');
  ensureFirebaseAdminInitialized();
  return admin.firestore();
}

// Export a getter function for Auth which ensures initialization first.
export function getAdminAuth() {
  console.log('[Firebase Admin] getAdminAuth() called.');
  ensureFirebaseAdminInitialized();
  return admin.auth();
}
