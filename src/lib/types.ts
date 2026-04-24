import type { Timestamp } from 'firebase/firestore';

/* ── Roles y membresía ────────────────────────────────────── */

export type Role = 'admin' | 'vendedor' | 'cocina' | 'delivery';

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrador',
  vendedor: 'Vendedor',
  cocina: 'Cocina',
  delivery: 'Delivery',
};

/* ── Perfil del usuario (cross-tenant) ────────────────────── */

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  organizationIds: string[];
  defaultOrganizationId: string | null;
  createdAt: Timestamp;
}

/* ── Organización ─────────────────────────────────────────── */

export interface Organization {
  id: string;
  name: string;
  ownerId: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Member {
  uid: string;
  role: Role;
  addedAt: Timestamp;
  addedBy: string;
}

/* ── Eventos ──────────────────────────────────────────────── */

export type EventStatus =
  | 'borrador'
  | 'activo'
  | 'agotado'
  | 'finalizado'
  | 'cancelado';

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  borrador: 'Borrador',
  activo: 'Activo',
  agotado: 'Agotado',
  finalizado: 'Finalizado',
  cancelado: 'Cancelado',
};

export interface Event {
  id: string;
  name: string;
  description: string;
  location: string;
  coverImage: string | null;
  startAt: Timestamp;
  endAt: Timestamp;
  basePrice: number;
  totalStock: number;
  stockRemaining: number;
  status: EventStatus;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/**
 * Datos de entrada para crear un evento — lo que viene del form
 * antes de agregar metadata server-side (id, createdBy, timestamps).
 */
export interface EventInput {
  name: string;
  description: string;
  location: string;
  startAt: Date;
  endAt: Date;
  basePrice: number;
  totalStock: number;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
}
