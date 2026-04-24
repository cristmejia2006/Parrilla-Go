import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import { auth } from '@/lib/firebase/client';
import {
  subscribeMyMembership,
  subscribeOrganizationsByIds,
} from '@/lib/firestore/organizations';
import {
  getOrCreateUserProfile,
  subscribeUserProfile,
} from '@/lib/firestore/users';
import type { Member, Organization, Role, UserProfile } from '@/lib/types';

export type AppStatus = 'loading' | 'unauthenticated' | 'no-org' | 'ready';

interface AppState {
  status: AppStatus;
  user: User | null;
  profile: UserProfile | null;
  orgs: Organization[];
  currentOrg: Organization | null;
  role: Role | null;

  /** ID de la org activa persistido en localStorage (selector manual). */
  activeOrgId: string | null;

  /** Cambia la organización activa (persiste y re-suscribe membresía). */
  switchOrg: (orgId: string) => void;

  /** @internal — usado por las suscripciones internas. */
  _setState: (patch: Partial<AppState>) => void;
}

/**
 * Store singleton de sesión + organización.
 *
 * ## Por qué un store en lugar de React Context
 *
 * Cada isla de Astro hidrata como un root React independiente — un
 * Context declarado en `<DashboardShell>` no es visible desde
 * `<EventsList>` (otra isla hermana). Un store a nivel de módulo
 * (zustand) sí se comparte porque los módulos JS son singletons en
 * el navegador.
 */
export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      status: 'loading',
      user: null,
      profile: null,
      orgs: [],
      currentOrg: null,
      role: null,
      activeOrgId: null,

      switchOrg: (orgId) => {
        const s = useAppStore.getState();
        const found = s.orgs.find((o) => o.id === orgId);
        if (!found || !s.user) return;
        set({ currentOrg: found, activeOrgId: orgId, role: null });
        resubscribeMembership(orgId, s.user.uid);
      },

      _setState: (patch) => set(patch),
    }),
    {
      name: 'parrillago:app',
      storage: createJSONStorage(() => localStorage),
      // Sólo persiste la selección del usuario — no el estado derivado
      // (user/profile/orgs se re-hidratan desde Firebase en cada sesión).
      partialize: (s) => ({ activeOrgId: s.activeOrgId }),
    },
  ),
);

/* ── Side effects: suscripciones a Firebase ──────────────── */

let unsubProfile: (() => void) | null = null;
let unsubOrgs: (() => void) | null = null;
let unsubMember: (() => void) | null = null;

function pickActiveOrgId(profile: UserProfile, orgs: Organization[]): string | null {
  if (orgs.length === 0) return null;
  const stored = useAppStore.getState().activeOrgId;
  if (stored && orgs.some((o) => o.id === stored)) return stored;
  if (
    profile.defaultOrganizationId &&
    orgs.some((o) => o.id === profile.defaultOrganizationId)
  ) {
    return profile.defaultOrganizationId;
  }
  return orgs[0].id;
}

function resubscribeMembership(orgId: string, uid: string) {
  unsubMember?.();
  unsubMember = subscribeMyMembership(orgId, uid, (m: Member | null) => {
    useAppStore.setState({ role: m?.role ?? null });
  });
}

let started = false;

export function startAppStore() {
  if (started || typeof window === 'undefined') return;
  started = true;

  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      unsubProfile?.();
      unsubOrgs?.();
      unsubMember?.();
      unsubProfile = unsubOrgs = unsubMember = null;
      useAppStore.setState({
        status: 'unauthenticated',
        user: null,
        profile: null,
        orgs: [],
        currentOrg: null,
        role: null,
        activeOrgId: null,
      });
      return;
    }

    try {
      await getOrCreateUserProfile(user);
    } catch (err) {
      console.error('No se pudo cargar el perfil:', err);
      return;
    }

    unsubProfile?.();
    unsubProfile = subscribeUserProfile(user.uid, (profile) => {
      if (!profile) return;
      useAppStore.setState({ user, profile });

      if (profile.organizationIds.length === 0) {
        unsubOrgs?.();
        unsubMember?.();
        unsubOrgs = unsubMember = null;
        useAppStore.setState({
          status: 'no-org',
          orgs: [],
          currentOrg: null,
          role: null,
        });
        return;
      }

      unsubOrgs?.();
      unsubOrgs = subscribeOrganizationsByIds(profile.organizationIds, (orgs) => {
        const activeId = pickActiveOrgId(profile, orgs);
        const currentOrg = orgs.find((o) => o.id === activeId) ?? null;
        useAppStore.setState({
          status: 'ready',
          orgs,
          currentOrg,
          activeOrgId: currentOrg?.id ?? null,
        });
        if (currentOrg) resubscribeMembership(currentOrg.id, user.uid);
      });
    });
  });
}

// Auto-arranque en el navegador.
if (typeof window !== 'undefined') {
  startAppStore();
}
