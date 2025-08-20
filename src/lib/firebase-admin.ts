
import * as admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';

// This function is the single source of truth for initialization.
function ensureFirebaseAdminInitialized() {
  if (!getApps().length) {
    try {
      // When deployed, this will use the service account associated with the Cloud Run instance.
      // For local development, it relies on GOOGLE_APPLICATION_CREDENTIALS.
      admin.initializeApp();
      console.log('Firebase Admin SDK Initialized.');
    } catch (error: any) {
      console.error('Firebase Admin SDK initialization failure:', error.message);
      // We are not re-throwing the error to prevent app crashes on load,
      // but initialization will be retried on next call.
    }
  }
}

// Export a getter function for Firestore which ensures initialization first.
export function getAdminDb() {
  ensureFirebaseAdminInitialized();
  return admin.firestore();
}

// Export a getter function for Auth which ensures initialization first.
export function getAdminAuth() {
  ensureFirebaseAdminInitialized();
  return admin.auth();
}
