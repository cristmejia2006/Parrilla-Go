import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';

import { db } from '@/lib/firebase/client';
import type { Event, EventInput, EventStatus } from '@/lib/types';
import { orgsCol } from './organizations';

/**
 * Path helper — todas las subcolecciones de eventos cuelgan de la org.
 */
function eventsRef(orgId: string) {
  return collection(db, orgsCol, orgId, 'events');
}

/**
 * Crea un evento nuevo en la organización. Siempre arranca en estado
 * `borrador` — publicarlo es un paso explícito posterior.
 */
export async function createEvent(
  orgId: string,
  createdBy: string,
  input: EventInput,
): Promise<string> {
  const now = serverTimestamp();
  const ref = await addDoc(eventsRef(orgId), {
    name: input.name.trim(),
    description: input.description.trim(),
    location: input.location.trim(),
    coverImage: null,
    startAt: Timestamp.fromDate(input.startAt),
    endAt: Timestamp.fromDate(input.endAt),
    basePrice: input.basePrice,
    totalStock: input.totalStock,
    stockRemaining: input.totalStock,
    status: 'borrador' as const,
    deliveryEnabled: input.deliveryEnabled,
    pickupEnabled: input.pickupEnabled,
    createdBy,
    createdAt: now,
    updatedAt: now,
  });
  return ref.id;
}

/**
 * Suscripción en tiempo real a todos los eventos de la organización,
 * ordenados por fecha de creación (más recientes primero).
 */
export function subscribeEvents(
  orgId: string,
  cb: (events: Event[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const q = query(eventsRef(orgId), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      cb(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Event, 'id'>),
        })),
      );
    },
    (err) => onError?.(err),
  );
}

/**
 * Referencia a un evento específico — útil para páginas de detalle.
 */
export function eventDoc(orgId: string, eventId: string) {
  return doc(db, orgsCol, orgId, 'events', eventId);
}

/**
 * Suscripción en tiempo real a un evento específico. `cb` recibe
 * `null` si el documento no existe (o fue borrado).
 */
export function subscribeEvent(
  orgId: string,
  eventId: string,
  cb: (event: Event | null) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  return onSnapshot(
    eventDoc(orgId, eventId),
    (snap) => {
      if (!snap.exists()) {
        cb(null);
        return;
      }
      cb({ id: snap.id, ...(snap.data() as Omit<Event, 'id'>) });
    },
    (err) => onError?.(err),
  );
}

/**
 * Actualiza campos editables de un evento. `stockRemaining` nunca se
 * modifica aquí (se mueve con las ventas/cancelaciones). `createdBy` y
 * `createdAt` tampoco — están protegidos por las Firestore rules.
 */
export async function updateEvent(
  orgId: string,
  eventId: string,
  patch: Partial<EventInput>,
): Promise<void> {
  const updateData: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (patch.name !== undefined) updateData.name = patch.name.trim();
  if (patch.description !== undefined) updateData.description = patch.description.trim();
  if (patch.location !== undefined) updateData.location = patch.location.trim();
  if (patch.startAt !== undefined) updateData.startAt = Timestamp.fromDate(patch.startAt);
  if (patch.endAt !== undefined) updateData.endAt = Timestamp.fromDate(patch.endAt);
  if (patch.basePrice !== undefined) updateData.basePrice = patch.basePrice;
  if (patch.deliveryEnabled !== undefined) updateData.deliveryEnabled = patch.deliveryEnabled;
  if (patch.pickupEnabled !== undefined) updateData.pickupEnabled = patch.pickupEnabled;

  await updateDoc(eventDoc(orgId, eventId), updateData);
}

/**
 * Cambia sólo el estado del evento (publicar, cancelar, finalizar…).
 */
export async function updateEventStatus(
  orgId: string,
  eventId: string,
  status: EventStatus,
): Promise<void> {
  await updateDoc(eventDoc(orgId, eventId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Borra un evento. En el futuro: considerar soft-delete si hay pedidos
 * asociados. Por ahora borrado físico — las rules sólo lo permiten al
 * admin.
 */
export async function deleteEvent(orgId: string, eventId: string): Promise<void> {
  await deleteDoc(eventDoc(orgId, eventId));
}
