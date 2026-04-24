import type { AuthError } from 'firebase/auth';

/**
 * Traduce un `AuthError` de Firebase (o cualquier error) a un mensaje
 * en español listo para mostrar al usuario.
 */
export function toSpanishError(err: unknown): string {
  const code = (err as AuthError)?.code ?? '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Correo o contraseña incorrectos.';
    case 'auth/invalid-email':
      return 'El correo electrónico no es válido.';
    case 'auth/email-already-in-use':
      return 'Ya existe una cuenta con este correo. Inicia sesión.';
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres.';
    case 'auth/missing-email':
      return 'Ingresa tu correo electrónico.';
    case 'auth/missing-password':
      return 'Ingresa tu contraseña.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Espera unos minutos e intenta de nuevo.';
    case 'auth/network-request-failed':
      return 'Sin conexión. Revisa tu internet e intenta de nuevo.';
    case 'auth/user-disabled':
      return 'Esta cuenta ha sido deshabilitada. Contacta a soporte.';
    case 'auth/popup-blocked':
      return 'Tu navegador bloqueó la ventana de Google. Permite pop-ups e intenta de nuevo.';
    case 'auth/popup-closed-by-user':
      return 'Cerraste la ventana de Google antes de terminar.';
    case 'auth/account-exists-with-different-credential':
      return 'Ya existe una cuenta con este correo usando otro método de acceso.';
    default:
      return 'Algo salió mal. Intenta de nuevo.';
  }
}

/**
 * Redirige al destino indicado en `?next=`. Sólo acepta rutas internas
 * (mismo origen) para prevenir open-redirects hacia dominios externos.
 */
export function redirectToNext(fallback = '/dashboard') {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('next') ?? fallback;
  const safe = raw.startsWith('/') && !raw.startsWith('//') ? raw : fallback;
  window.location.replace(safe);
}
