import { useEffect, useState, type SVGProps } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  setPersistence,
  signInWithPopup,
  updateProfile,
  type AuthError,
} from 'firebase/auth';

import { auth } from '@/lib/firebase/client';
import { redirectToNext, toSpanishError } from '@/lib/auth-errors';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

type Pending = 'email' | 'google' | null;

export default function RegisterForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [pending, setPending] = useState<Pending>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) redirectToNext();
    });
    return unsub;
  }, []);

  const handleSubmit: React.ComponentProps<'form'>['onSubmit'] = async (e) => {
    e.preventDefault();
    if (pending) return;
    setError(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Ingresa tu nombre.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setPending('email');
    try {
      await setPersistence(
        auth,
        remember ? browserLocalPersistence : browserSessionPersistence,
      );
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: trimmedName });
      // Envío del correo de verificación — no bloquea el flujo si falla.
      void sendEmailVerification(cred.user).catch(() => {});
      redirectToNext();
    } catch (err) {
      setError(toSpanishError(err));
      setPending(null);
    }
  };

  const handleGoogle = async () => {
    if (pending) return;
    setError(null);
    setPending('google');
    try {
      await setPersistence(
        auth,
        remember ? browserLocalPersistence : browserSessionPersistence,
      );
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
      redirectToNext();
    } catch (err) {
      const code = (err as AuthError)?.code;
      if (code === 'auth/cancelled-popup-request') {
        setPending(null);
        return;
      }
      setError(toSpanishError(err));
      setPending(null);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex w-full max-w-xs flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Nombre</Label>
        <Input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          placeholder="Tu nombre"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={pending !== null}
          aria-invalid={error ? true : undefined}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Correo electrónico</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="tu@correo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={pending !== null}
          aria-invalid={error ? true : undefined}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Contraseña</Label>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            required
            minLength={6}
            placeholder="Mínimo 6 caracteres"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={pending !== null}
            aria-invalid={error ? true : undefined}
            aria-describedby="password-hint"
            className="pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="text-muted-foreground hover:text-foreground focus-visible:outline-ring absolute inset-y-0 right-0 flex items-center justify-center rounded-md px-3 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50"
            disabled={pending !== null}
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        <p id="password-hint" className="text-muted-foreground text-sm">
          Usa al menos 6 caracteres.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Checkbox
          id="remember"
          checked={remember}
          onCheckedChange={(v) => setRemember(v === true)}
          disabled={pending !== null}
        />
        <Label htmlFor="remember" className="text-muted-foreground font-normal">
          Recuérdame en este dispositivo
        </Label>
      </div>

      {error ? (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      ) : null}

      <Button type="submit" size="lg" disabled={pending !== null} className="mt-1">
        {pending === 'email' ? <Loader2 className="size-4 animate-spin" /> : null}
        {pending === 'email' ? 'Creando cuenta…' : 'Crear cuenta'}
      </Button>

      <div className="relative my-1">
        <div aria-hidden="true" className="absolute inset-0 flex items-center">
          <div className="bg-border h-px w-full"></div>
        </div>
        <div className="relative flex justify-center">
          <span className="bg-background text-muted-foreground px-3 text-sm">o continúa con</span>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        size="lg"
        onClick={handleGoogle}
        disabled={pending !== null}
      >
        {pending === 'google' ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <GoogleIcon className="size-4" />
        )}
        Google
      </Button>

      <p className="text-muted-foreground text-center text-xs text-balance">
        Al crear tu cuenta aceptas los <a href="/terms" className="underline underline-offset-4 hover:text-foreground">Términos</a>{' '}
        y la <a href="/privacy" className="underline underline-offset-4 hover:text-foreground">Política de privacidad</a>.
      </p>
    </form>
  );
}

function GoogleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.49 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H1.82C1.06 8.55.64 10.22.64 12s.42 3.45 1.18 4.93l2.85-2.22.82-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}
