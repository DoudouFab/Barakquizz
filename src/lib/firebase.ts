import { initializeApp } from 'firebase/app';
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInAnonymously,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db: Firestore = (() => {
  try {
    return initializeFirestore(
      app,
      typeof window !== 'undefined'
        ? { experimentalForceLongPolling: true, ignoreUndefinedProperties: true }
        : { ignoreUndefinedProperties: true },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
})();
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Blueprint-synchronized validation limits (parsed from firebase-blueprint.json)
export const BLUEPRINT_LIMITS = {
  ROOM_CODE_MIN: 4,
  ROOM_CODE_MAX: 6,
  ROOM_CODE_PATTERN: /^[0-9]{4,6}$/,
  UID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  PLAYER_NAME_MAX: 18,
  AVATAR_MAX: 45000,
  REACTION_TEXT_MAX: 80,
  MAX_CUSTOM_QUESTIONS: 25,
  MAX_STANDINGS: 24,
} as const;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  const probe = () => getDocFromServer(doc(db, 'test', 'connection'));
  try {
    await probe();
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      try {
        await probe();
        return true;
      } catch (retryError) {
        if (
          retryError instanceof Error &&
          retryError.message.includes('the client is offline')
        ) {
          console.error('Please check your Firebase configuration.');
          return false;
        }
        return true;
      }
    }
    // Any server response (including permission-denied when signed out) confirms online reachability
    return true;
  }
}

if (typeof window !== 'undefined') {
  void testConnection();
}

function isStandalonePWA(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    nav.standalone === true ||
    window.matchMedia?.('(display-mode: standalone)')?.matches === true ||
    window.matchMedia?.('(display-mode: fullscreen)')?.matches === true
  );
}

export async function signInGuest(): Promise<User> {
  const result = await signInAnonymously(auth);
  return result.user;
}

export async function checkGoogleRedirectResult(): Promise<User | null> {
  const res = await getRedirectResult(auth);
  return res?.user ?? null;
}

export async function signInWithGoogle(): Promise<User> {
  const inIframe = typeof window !== 'undefined' && window.self !== window.top;
  const standalone = isStandalonePWA();
  const timeoutErr = Object.assign(new Error('Google popup timeout'), {
    code: 'auth/popup-timeout',
  });

  try {
    const result = await Promise.race([
      signInWithPopup(auth, googleProvider),
      new Promise<never>((_, reject) => {
        window.setTimeout(() => reject(timeoutErr), 20000);
      }),
    ]);
    return result.user;
  } catch (err) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    if (
      standalone &&
      !inIframe &&
      (code === 'auth/popup-blocked' ||
        code === 'auth/popup-timeout' ||
        code === 'auth/operation-not-supported-in-this-environment')
    ) {
      await signInWithRedirect(auth, googleProvider);
      throw Object.assign(new Error('Redirecting to Google'), {
        code: 'auth/redirect-pending',
      });
    }
    throw err;
  }
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

export function formatFirebaseAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  const msg = err instanceof Error ? err.message : String(err);

  if (code === 'auth/redirect-pending') {
    return 'Redirection vers Google en cours...';
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Connexion Google annulée.';
  }
  if (code === 'auth/popup-blocked' || code === 'auth/popup-timeout') {
    return 'La fenêtre Google a été bloquée ou n’a pas répondu dans l’application installée. Réessaie ou utilise le mode invité sans compte / Passe-passe.';
  }
  if (code === 'auth/operation-not-allowed' || code === 'auth/admin-restricted-operation') {
    return 'La connexion invité anonyme n’est pas encore activée sur ce projet Firebase (Firebase Console → Authentication → Sign-in method → Anonyme). Tu peux quand même te connecter avec Google ou jouer en Solo / Passe-passe.';
  }
  if (code === 'auth/unauthorized-domain') {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'ce domaine';
    return `Domaine « ${host} » non autorisé dans Firebase Auth (ajoute-le dans Firebase Console → Authentication → Settings → Authorized domains).`;
  }
  if (msg.includes('Quota exceeded')) {
    return 'Quota Firestore quotidien atteint pour aujourd’hui (réessaie demain).';
  }
  return 'Impossible de se connecter pour le moment.';
}
