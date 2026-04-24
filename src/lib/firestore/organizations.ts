import {
  arrayUnion,
  collection,
  doc,
  documentId,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';

import { db } from '@/lib/firebase/client';
import type { Member, Organization } from '@/lib/types';
import { usersCol } from './users';

export const orgsCol = 'organizations';

/**
 * Crea una nueva organización y, en la misma transacción batch:
 * - Registra al creador como miembro `admin`.
 * - Agrega el `orgId` al perfil del usuario y lo marca como default.
 *
 * Devuelve el ID de la organización creada.
 */
export async function createOrganization(opts: {
  name: string;
  ownerUid: string;
}): Promise<string> {
  const now = serverTimestamp();

  // Paso 1: crear la org (rule: ownerId === auth.uid).
  // Se hace como setDoc independiente porque las rules de los writes
  // siguientes necesitan `get()` sobre la org recién creada — dentro
  // de un batch los `get()` no ven las escrituras del mismo batch.
  const orgRef = doc(collection(db, orgsCol));
  await setDoc(orgRef, {
    name: opts.name.trim(),
    ownerId: opts.ownerUid,
    createdAt: now,
    updatedAt: now,
  });

  // Paso 2: crear membresía admin + actualizar perfil — en batch
  // porque ahora la rule del member sí puede resolver ownerId vía get().
  const batch = writeBatch(db);
  batch.set(doc(db, orgsCol, orgRef.id, 'members', opts.ownerUid), {
    role: 'admin',
    addedAt: now,
    addedBy: opts.ownerUid,
  });
  batch.update(doc(db, usersCol, opts.ownerUid), {
    organizationIds: arrayUnion(orgRef.id),
    defaultOrganizationId: orgRef.id,
  });
  await batch.commit();

  return orgRef.id;
}

/**
 * Actualiza campos editables de una organización.
 */
export async function updateOrganization(
  orgId: string,
  patch: Partial<Pick<Organization, 'name'>>,
): Promise<void> {
  await updateDoc(doc(db, orgsCol, orgId), {
    ...patch,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Suscripción a las organizaciones cuyos IDs están en `ids`.
 * Firestore soporta máximo 30 valores en `in` queries; suficiente
 * para un usuario con decenas de membresías.
 */
export function subscribeOrganizationsByIds(
  ids: string[],
  cb: (orgs: Organization[]) => void,
): Unsubscribe {
  if (ids.length === 0) {
    cb([]);
    return () => {};
  }
  const q = query(collection(db, orgsCol), where(documentId(), 'in', ids.slice(0, 30)));
  return onSnapshot(q, (snap) => {
    cb(
      snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Organization, 'id'>),
      })),
    );
  });
}

/**
 * Obtiene el documento de membresía del usuario actual dentro de la
 * organización, para saber su rol.
 */
export function subscribeMyMembership(
  orgId: string,
  uid: string,
  cb: (member: Member | null) => void,
): Unsubscribe {
  const ref = doc(db, orgsCol, orgId, 'members', uid);
  return onSnapshot(ref, (snap) => {
    if (!snap.exists()) {
      cb(null);
      return;
    }
    cb({ uid: snap.id, ...(snap.data() as Omit<Member, 'uid'>) });
  });
}

/**
 * Lista única (one-shot) de organizaciones por IDs. Útil en flujos
 * que no necesitan realtime.
 */
export async function getOrganizationsByIds(ids: string[]): Promise<Organization[]> {
  if (ids.length === 0) return [];
  const q = query(collection(db, orgsCol), where(documentId(), 'in', ids.slice(0, 30)));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Organization, 'id'>),
  }));
}
