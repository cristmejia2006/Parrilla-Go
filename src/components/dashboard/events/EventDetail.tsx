import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  CircleOff,
  Loader2,
  MapPin,
  Pencil,
  PlayCircle,
  Trash2,
} from 'lucide-react';

import { useAppStore } from '@/lib/app-store';
import {
  deleteEvent,
  subscribeEvent,
  updateEventStatus,
} from '@/lib/firestore/events';
import type { Event, EventStatus } from '@/lib/types';
import { EVENT_STATUS_LABELS } from '@/lib/types';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

interface Props {
  eventId: string;
}

export default function EventDetail({ eventId }: Props) {
  const status = useAppStore((s) => s.status);
  const currentOrg = useAppStore((s) => s.currentOrg);
  const role = useAppStore((s) => s.role);

  const [event, setEvent] = useState<Event | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<null | 'publish' | 'unpublish' | 'delete'>(null);

  useEffect(() => {
    if (!currentOrg) return;
    setEvent(undefined);
    setError(null);
    const unsub = subscribeEvent(
      currentOrg.id,
      eventId,
      (e) => setEvent(e),
      (err) => {
        console.error('Error al cargar evento:', err);
        setError('No pudimos cargar el evento.');
      },
    );
    return unsub;
  }, [currentOrg?.id, eventId]);

  if (status !== 'ready' || !currentOrg || event === undefined) {
    return <DetailSkeleton />;
  }

  if (event === null) {
    return <NotFound />;
  }

  const canManage = role === 'admin';

  async function handlePublish(next: EventStatus) {
    if (!currentOrg || pending) return;
    setPending(next === 'activo' ? 'publish' : 'unpublish');
    setError(null);
    try {
      await updateEventStatus(currentOrg.id, eventId, next);
    } catch (err) {
      console.error('Error al cambiar estado:', err);
      setError('No pudimos cambiar el estado. Intenta de nuevo.');
    } finally {
      setPending(null);
    }
  }

  async function handleDelete() {
    if (!currentOrg || pending) return;
    setPending('delete');
    setError(null);
    try {
      await deleteEvent(currentOrg.id, eventId);
      window.location.replace('/dashboard/eventos');
    } catch (err) {
      console.error('Error al borrar evento:', err);
      setError('No pudimos borrar el evento. Intenta de nuevo.');
      setPending(null);
    }
  }

  const soldPct =
    event.totalStock > 0
      ? Math.round(((event.totalStock - event.stockRemaining) / event.totalStock) * 100)
      : 0;

  return (
    <div className="flex flex-col gap-8">
      {/* Breadcrumb + title + actions */}
      <div className="flex flex-col gap-4">
        <a
          href="/dashboard/eventos"
          className="text-muted-foreground hover:text-foreground inline-flex w-fit items-center gap-1.5 text-sm underline-offset-4 hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Volver a eventos
        </a>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-foreground text-2xl font-semibold tracking-tight text-balance">
                {event.name}
              </h2>
              <StatusBadge status={event.status} />
            </div>
            <p className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="size-4 shrink-0" aria-hidden="true" />
                <time dateTime={event.startAt.toDate().toISOString()}>
                  {formatRange(event.startAt.toDate(), event.endAt.toDate())}
                </time>
              </span>
              {event.location ? (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{event.location}</span>
                </span>
              ) : null}
            </p>
          </div>

          {canManage ? (
            <div className="flex flex-wrap items-center gap-2">
              {event.status === 'borrador' ? (
                <Button
                  onClick={() => handlePublish('activo')}
                  disabled={pending !== null}
                >
                  {pending === 'publish' ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <PlayCircle className="size-4" aria-hidden="true" />
                  )}
                  Publicar
                </Button>
              ) : event.status === 'activo' ? (
                <Button
                  variant="outline"
                  onClick={() => handlePublish('borrador')}
                  disabled={pending !== null}
                >
                  {pending === 'unpublish' ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <CircleOff className="size-4" aria-hidden="true" />
                  )}
                  Despublicar
                </Button>
              ) : null}

              <Button asChild variant="outline">
                <a href={`/dashboard/eventos/${eventId}/editar`}>
                  <Pencil className="size-4" aria-hidden="true" />
                  Editar
                </a>
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" disabled={pending !== null}>
                    {pending === 'delete' ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Trash2 className="size-4" aria-hidden="true" />
                    )}
                    Borrar
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Borrar este evento?</AlertDialogTitle>
                    <AlertDialogDescription className="text-pretty">
                      Se eliminará <strong className="text-foreground">{event.name}</strong> y
                      toda su configuración (partes, zonas). Esta acción no se puede deshacer.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-destructive hover:bg-destructive/90 text-white"
                      onClick={(e) => {
                        e.preventDefault();
                        void handleDelete();
                      }}
                    >
                      Sí, borrar
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          ) : null}
        </div>
      </div>

      {error ? (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      ) : null}

      {/* KPI row — ventas / stock / precio */}
      <section aria-label="Resumen" className="rounded-xl border">
        <dl className="grid grid-cols-2 lg:grid-cols-4">
          <Kpi
            label="Precio base"
            value={`S/ ${event.basePrice.toFixed(2)}`}
            borderClasses=""
          />
          <Kpi
            label="Stock total"
            value={event.totalStock.toString()}
            borderClasses="border-l"
          />
          <Kpi
            label="Stock restante"
            value={event.stockRemaining.toString()}
            hint={`${soldPct}% vendido`}
            borderClasses="border-t lg:border-t-0 lg:border-l"
          />
          <Kpi
            label="Entregas"
            value={fulfillmentLabel(event)}
            borderClasses="border-t border-l lg:border-t-0"
          />
        </dl>
      </section>

      {/* Descripción */}
      <section className="rounded-xl border">
        <h3 className="text-foreground border-b px-6 py-4 text-base font-semibold tracking-tight">
          Descripción
        </h3>
        <div className="p-6">
          {event.description ? (
            <p className="text-foreground text-pretty whitespace-pre-wrap">
              {event.description}
            </p>
          ) : (
            <p className="text-muted-foreground text-sm italic">
              Sin descripción. {canManage ? 'Edita el evento para agregar detalles que verán tus clientes.' : ''}
            </p>
          )}
        </div>
      </section>

      {/* Próximos pasos */}
      <section className="rounded-xl border">
        <h3 className="text-foreground border-b px-6 py-4 text-base font-semibold tracking-tight">
          Próximos pasos
        </h3>
        <ul className="divide-y" role="list">
          <StepItem
            title="Configurar partes de la parrilla"
            description="Define qué puede pedir el cliente: pecho, ala, pierna, mixto…"
            href={`/dashboard/eventos/${eventId}/partes`}
            enabled={false}
          />
          {event.deliveryEnabled ? (
            <StepItem
              title="Configurar zonas de delivery"
              description="Zonas disponibles, costos y tiempos estimados."
              href={`/dashboard/eventos/${eventId}/zonas`}
              enabled={false}
            />
          ) : null}
          <StepItem
            title="Página pública del evento"
            description="El link que compartirás con tus clientes para comprar."
            href={`/e/${eventId}`}
            enabled={false}
          />
        </ul>
      </section>
    </div>
  );
}

/* ── UI helpers ──────────────────────────────────────────── */

function Kpi({
  label,
  value,
  hint,
  borderClasses,
}: {
  label: string;
  value: string;
  hint?: string;
  borderClasses: string;
}) {
  return (
    <div className={`flex flex-col gap-1 p-6 ${borderClasses}`}>
      <dt className="text-muted-foreground truncate text-sm font-medium">{label}</dt>
      <dd className="text-foreground font-mono text-xl font-semibold tabular-nums tracking-tight">
        {value}
      </dd>
      {hint ? <dd className="text-muted-foreground text-xs tabular-nums">{hint}</dd> : null}
    </div>
  );
}

function StepItem({
  title,
  description,
  href,
  enabled,
}: {
  title: string;
  description: string;
  href: string;
  enabled: boolean;
}) {
  const content = (
    <div className="flex items-center justify-between gap-4 px-6 py-4">
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-foreground font-medium">{title}</p>
        <p className="text-muted-foreground text-sm text-pretty">{description}</p>
      </div>
      {enabled ? (
        <span aria-hidden="true" className="text-muted-foreground">
          →
        </span>
      ) : (
        <Badge variant="secondary" className="shrink-0">
          Próximamente
        </Badge>
      )}
    </div>
  );
  if (enabled) {
    return (
      <li>
        <a href={href} className="hover:bg-accent/50 block transition-colors">
          {content}
        </a>
      </li>
    );
  }
  return <li className="opacity-70">{content}</li>;
}

function StatusBadge({ status }: { status: EventStatus }) {
  const styles: Record<EventStatus, string> = {
    borrador: 'bg-secondary text-secondary-foreground',
    activo: 'bg-success/15 text-success border border-success/30',
    agotado: 'bg-warning/15 text-warning-foreground border border-warning/30',
    finalizado: 'bg-muted text-muted-foreground',
    cancelado: 'bg-destructive/15 text-destructive border border-destructive/30',
  };
  return <Badge className={styles[status]}>{EVENT_STATUS_LABELS[status]}</Badge>;
}

function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border px-6 py-16 text-center">
      <h3 className="text-foreground text-base font-semibold tracking-tight">
        Evento no encontrado
      </h3>
      <p className="text-muted-foreground max-w-[42ch] text-sm text-pretty">
        El evento que buscas no existe o fue eliminado.
      </p>
      <Button asChild size="sm">
        <a href="/dashboard/eventos">Volver a eventos</a>
      </Button>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-8 w-72" />
        <Skeleton className="h-4 w-96" />
      </div>
      <Skeleton className="h-28 w-full rounded-xl" />
      <Skeleton className="h-40 w-full rounded-xl" />
    </div>
  );
}

/* ── Formatters ──────────────────────────────────────────── */

function formatRange(start: Date, end: Date): string {
  const sameDay =
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth() &&
    start.getDate() === end.getDate();

  const dateFmt: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  };
  const timeFmt: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
  };

  const locale = 'es-PE';
  if (sameDay) {
    return `${start.toLocaleDateString(locale, dateFmt)} · ${start.toLocaleTimeString(locale, timeFmt)} – ${end.toLocaleTimeString(locale, timeFmt)}`;
  }
  return `${start.toLocaleString(locale, { ...dateFmt, ...timeFmt })} – ${end.toLocaleString(locale, { ...dateFmt, ...timeFmt })}`;
}

function fulfillmentLabel(e: Event): string {
  const parts: string[] = [];
  if (e.pickupEnabled) parts.push('Recojo');
  if (e.deliveryEnabled) parts.push('Delivery');
  return parts.length === 0 ? '—' : parts.join(' + ');
}
