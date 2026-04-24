import { useAppStore } from '@/lib/app-store';

/**
 * Hook ergonómico para leer el estado de sesión + organización.
 * Internamente usa el store global de zustand (`useAppStore`), que
 * es compartido entre todas las islas de Astro en la misma página.
 *
 * Para subscripciones más finas (sólo un campo), usa `useAppStore`
 * directamente con un selector: `useAppStore(s => s.currentOrg)`.
 */
export function useOrg() {
  return useAppStore();
}
