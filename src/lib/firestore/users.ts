import type { User } from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type Unsubscribe,
} from 'firebase/firestore';

import { db } from '@/lib/firebase/client';
import type { UserProfile } from '@/lib/types';

export const usersCol = 'users';

/**
 * Devuelve el perfil del usuario; si no existe, lo crea con los
 * datos del `User` de Firebase Auth. Idempotente — seguro de llamar
 * en cada login.
 */
export async function getOrCreateUserProfile(user: User): Promise<UserProfile> {
  const ref = doc(db, usersCol, user.uid);
  const snap = await getDoc(ref);

  if (snap.exists()) {
    return { uid: snap.id, ...(snap.data() as Omit<UserProfile, 'uid'>) };
  }

  const base = {
    email: user.email ?? '',
    displayName: user.displayName ?? (user.email?.split('@')[0] ?? 'Usuario'),
    photoURL: user.photoURL ?? null,
    organizationIds: [] as string[],
    defaultOrganizationId: null as string | null,
    createdAt: serverTimestamp(),
  };

  await setDoc(ref, base);
  const created = await getDoc(ref);
  return { uid: created.id, ...(created.data() as Omit<UserProfile, 'uid'>) };
}

/**
 * Suscripción en tiempo real al perfil del usuario. Útil para que la
 * UI se actualice al instante cuando se crea una nueva organización.
 */
export function subscribeUserProfile(
  uid: string,
  cb: (profile: UserProfile | null) => void,
): Unsubscribe {
  const ref = doc(db, usersCol, uid);
  return onSnapshot(ref, (snap) => {
    if (!snap.exists()) {
      cb(null);
      return;
    }
    cb({ uid: snap.id, ...(snap.data() as Omit<UserProfile, 'uid'>) });
  });
}
