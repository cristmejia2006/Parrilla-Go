import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

import { useAppStore } from '@/lib/app-store';
import { createOrganization } from '@/lib/firestore/organizations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';

export default function CreateOrgForm() {
  const status = useAppStore((s) => s.status);
  const user = useAppStore((s) => s.user);

  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Redirecciones según estado de sesión.
  useEffect(() => {
    if (status === 'unauthenticated') {
      window.location.replace('/login?next=%2Fonboarding');
    } else if (status === 'ready') {
      // Ya tiene org — al dashboard directo.
      window.location.replace('/dashboard');
    }
  }, [status]);

  if (status !== 'no-org' || !user) {
    return (
      <div className="flex w-full max-w-xs flex-col gap-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="mt-2 h-10 w-full" />
      </div>
    );
  }

  const handleSubmit: React.ComponentProps<'form'>['onSubmit'] = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('El nombre debe tener al menos 2 caracteres.');
      return;
    }
    if (trimmed.length > 80) {
      setError('El nombre es muy largo (máximo 80 caracteres).');
      return;
    }

    setSubmitting(true);
    try {
      await createOrganization({ name: trimmed, ownerUid: user.uid });
      // El store se actualiza vía las suscripciones; la redirección
      // también la hace el useEffect de arriba cuando status === 'ready'.
      window.location.replace('/dashboard');
    } catch (err) {
      console.error('Error al crear la organización:', err);
      setError('No pudimos crear tu parrilla. Intenta de nuevo.');
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex w-full max-w-xs flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="org-name">Nombre de tu parrilla</Label>
        <Input
          id="org-name"
          name="name"
          type="text"
          required
          autoComplete="organization"
          autoFocus
          placeholder="Ej. Parrillas del Centro"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={submitting}
          aria-invalid={error ? true : undefined}
          maxLength={80}
        />
        <p className="text-muted-foreground text-sm">
          Es el nombre que verás en tu panel. Puedes cambiarlo después.
        </p>
      </div>

      {error ? (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      ) : null}

      <Button type="submit" size="lg" disabled={submitting} className="mt-1">
        {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
        {submitting ? 'Creando…' : 'Crear mi parrilla'}
      </Button>
    </form>
  );
}
