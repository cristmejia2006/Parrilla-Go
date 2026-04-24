import { useState } from 'react';
import { ArrowLeft, Loader2, MailCheck } from 'lucide-react';
import { sendPasswordResetEmail, type AuthError } from 'firebase/auth';

import { auth } from '@/lib/firebase/client';
import { toSpanishError } from '@/lib/auth-errors';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const handleSubmit: React.ComponentProps<'form'>['onSubmit'] = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    const clean = email.trim();
    setSubmitting(true);
    try {
      await sendPasswordResetEmail(auth, clean);
      setSentTo(clean);
    } catch (err) {
      const code = (err as AuthError)?.code;
      // No revelamos si el correo existe o no (evita enumeración de cuentas).
      // Excepción: mostrar errores "de forma" para que el usuario corrija su input.
      if (code === 'auth/user-not-found') {
        setSentTo(clean);
      } else if (code === 'auth/invalid-email' || code === 'auth/missing-email') {
        setError(toSpanishError(err));
      } else {
        setError(toSpanishError(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (sentTo) {
    return (
      <div className="flex w-full max-w-xs flex-col gap-5" role="status" aria-live="polite">
        <div className="bg-brand-50 text-brand-700 border-brand-100 flex size-12 items-center justify-center rounded-full border">
          <MailCheck className="size-6" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="text-foreground text-xl font-semibold tracking-tight">
            Revisa tu correo
          </h2>
          <p className="text-muted-foreground text-pretty text-sm">
            Si existe una cuenta asociada a{' '}
            <span className="text-foreground font-medium break-all">{sentTo}</span>, recibirás un enlace para crear una nueva contraseña en los próximos minutos.
          </p>
          <p className="text-muted-foreground text-sm">
            El enlace es válido por 1 hora. Revisa también la carpeta de spam.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Button asChild size="lg">
            <a href="/login">Volver a iniciar sesión</a>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setSentTo(null);
              setEmail('');
            }}
          >
            Enviar a otro correo
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex w-full max-w-xs flex-col gap-5">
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
          disabled={submitting}
          aria-invalid={error ? true : undefined}
        />
      </div>

      {error ? (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      ) : null}

      <Button type="submit" size="lg" disabled={submitting} className="mt-1">
        {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
        {submitting ? 'Enviando…' : 'Enviar enlace de recuperación'}
      </Button>

      <a
        href="/login"
        className="text-muted-foreground hover:text-foreground focus-visible:outline-ring inline-flex items-center justify-center gap-1.5 rounded-md text-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Volver a iniciar sesión
      </a>
    </form>
  );
}
