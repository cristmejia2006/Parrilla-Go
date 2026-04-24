import { useState } from 'react';
import { Loader2 } from 'lucide-react';

import { useAppStore } from '@/lib/app-store';
import { createEvent } from '@/lib/firestore/events';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';

export default function NewEventForm() {
  const status = useAppStore((s) => s.status);
  const user = useAppStore((s) => s.user);
  const currentOrg = useAppStore((s) => s.currentOrg);
  const role = useAppStore((s) => s.role);
  const loading = status !== 'ready';

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [startAt, setStartAt] = useState('');
  const [endAt, setEndAt] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [totalStock, setTotalStock] = useState('');
  const [deliveryEnabled, setDeliveryEnabled] = useState(false);
  const [pickupEnabled, setPickupEnabled] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading || !user) return <FormSkeleton />;

  if (!currentOrg) {
    return (
      <p className="text-muted-foreground text-sm">
        No se pudo cargar tu organización. Recarga la página.
      </p>
    );
  }

  if (role !== 'admin') {
    return (
      <div className="flex flex-col gap-2 rounded-xl border p-6">
        <h3 className="text-foreground font-semibold">Sin permisos</h3>
        <p className="text-muted-foreground text-sm">
          Solo los administradores pueden crear eventos. Pide acceso a tu administrador.
        </p>
        <div>
          <Button asChild variant="outline" size="sm" className="mt-2">
            <a href="/dashboard/eventos">Volver a eventos</a>
          </Button>
        </div>
      </div>
    );
  }

  const handleSubmit: React.ComponentProps<'form'>['onSubmit'] = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    const start = startAt ? new Date(startAt) : null;
    const end = endAt ? new Date(endAt) : null;
    const priceNum = Number(basePrice);
    const stockNum = Number(totalStock);

    if (!name.trim()) return setError('El nombre del evento es obligatorio.');
    if (!location.trim()) return setError('El lugar es obligatorio.');
    if (!start || isNaN(start.getTime())) return setError('La fecha de inicio no es válida.');
    if (!end || isNaN(end.getTime())) return setError('La fecha de fin no es válida.');
    if (end <= start) return setError('La fecha de fin debe ser posterior a la de inicio.');
    if (isNaN(priceNum) || priceNum < 0) return setError('El precio debe ser mayor o igual a 0.');
    if (!Number.isInteger(stockNum) || stockNum < 1) {
      return setError('El stock debe ser un número entero mayor o igual a 1.');
    }
    if (!deliveryEnabled && !pickupEnabled) {
      return setError('Activa al menos una forma de entrega (recojo o delivery).');
    }

    setSubmitting(true);
    try {
      const id = await createEvent(currentOrg.id, user.uid, {
        name,
        description,
        location,
        startAt: start,
        endAt: end,
        basePrice: priceNum,
        totalStock: stockNum,
        deliveryEnabled,
        pickupEnabled,
      });
      window.location.assign(`/dashboard/eventos/${id}`);
    } catch (err) {
      console.error('Error al crear evento:', err);
      setError('No pudimos crear el evento. Intenta de nuevo.');
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex max-w-2xl flex-col gap-8">
      <Section title="Información básica">
        <Field label="Nombre del evento" htmlFor="name" required>
          <Input
            id="name"
            name="name"
            type="text"
            required
            maxLength={80}
            placeholder="Ej. Gran Parrillada Pro Fondos"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={submitting}
          />
        </Field>

        <Field
          label="Descripción"
          htmlFor="description"
          hint="Detalles que verán tus clientes al comprar."
        >
          <Textarea
            id="description"
            name="description"
            maxLength={500}
            placeholder="Menú, ambiente, reglas, etc."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={submitting}
            className="min-h-24"
          />
        </Field>

        <Field label="Lugar" htmlFor="location" required>
          <Input
            id="location"
            name="location"
            type="text"
            required
            maxLength={120}
            placeholder="Ej. San Juan, Iquitos"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            disabled={submitting}
          />
        </Field>
      </Section>

      <Section title="Fecha y hora">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Inicio" htmlFor="startAt" required>
            <Input
              id="startAt"
              name="startAt"
              type="datetime-local"
              required
              value={startAt}
              onChange={(e) => setStartAt(e.target.value)}
              disabled={submitting}
            />
          </Field>
          <Field label="Fin" htmlFor="endAt" required>
            <Input
              id="endAt"
              name="endAt"
              type="datetime-local"
              required
              value={endAt}
              onChange={(e) => setEndAt(e.target.value)}
              disabled={submitting}
            />
          </Field>
        </div>
      </Section>

      <Section title="Precio y stock">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Precio base (S/)" htmlFor="basePrice" required>
            <Input
              id="basePrice"
              name="basePrice"
              type="number"
              inputMode="decimal"
              required
              min="0"
              step="0.10"
              placeholder="15.00"
              value={basePrice}
              onChange={(e) => setBasePrice(e.target.value)}
              disabled={submitting}
            />
          </Field>
          <Field label="Stock total (platos)" htmlFor="totalStock" required>
            <Input
              id="totalStock"
              name="totalStock"
              type="number"
              inputMode="numeric"
              required
              min="1"
              step="1"
              placeholder="300"
              value={totalStock}
              onChange={(e) => setTotalStock(e.target.value)}
              disabled={submitting}
            />
          </Field>
        </div>
      </Section>

      <Section title="Entrega">
        <ToggleRow
          id="pickup"
          label="Recojo en el local"
          description="Los clientes retiran su pedido en persona."
          checked={pickupEnabled}
          onCheckedChange={setPickupEnabled}
          disabled={submitting}
        />
        <ToggleRow
          id="delivery"
          label="Delivery"
          description="Envías a domicilio. Podrás configurar zonas y tarifas después."
          checked={deliveryEnabled}
          onCheckedChange={setDeliveryEnabled}
          disabled={submitting}
        />
      </Section>

      {error ? (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      ) : null}

      <div className="flex items-center justify-end gap-3 border-t pt-6">
        <Button asChild variant="ghost" type="button">
          <a href="/dashboard/eventos">Cancelar</a>
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
          {submitting ? 'Guardando…' : 'Crear evento'}
        </Button>
      </div>

      <p className="text-muted-foreground text-sm">
        El evento se crea como <strong className="text-foreground font-medium">borrador</strong>.
        Podrás activarlo cuando esté listo para vender.
      </p>
    </form>
  );
}

/* ── UI helpers ──────────────────────────────────────────── */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-foreground text-base font-semibold tracking-tight">{title}</h2>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={htmlFor}>
        {label}
        {required ? <span className="text-muted-foreground font-normal"> *</span> : null}
      </Label>
      {children}
      {hint ? <p className="text-muted-foreground text-sm">{hint}</p> : null}
    </div>
  );
}

function ToggleRow({
  id,
  label,
  description,
  checked,
  onCheckedChange,
  disabled,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-6 rounded-lg border p-4">
      <div className="flex flex-col gap-1">
        <Label htmlFor={id} className="text-foreground text-sm font-medium">
          {label}
        </Label>
        <p className="text-muted-foreground text-sm text-pretty">{description}</p>
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
      />
    </div>
  );
}

function FormSkeleton() {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <Skeleton className="h-6 w-40" />
      <Skeleton className="h-9 w-full" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-9 w-full" />
    </div>
  );
}
