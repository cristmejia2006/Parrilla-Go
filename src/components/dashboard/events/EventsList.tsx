import { useEffect, useState } from 'react';
import { CalendarPlus, PartyPopper } from 'lucide-react';

import { useAppStore } from '@/lib/app-store';
import { subscribeEvents } from '@/lib/firestore/events';
import type { Event, EventStatus } from '@/lib/types';
import { EVENT_STATUS_LABELS } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function EventsList() {
  const status = useAppStore((s) => s.status);
  const currentOrg = useAppStore((s) => s.currentOrg);
  const role = useAppStore((s) => s.role);

  const [events, setEvents] = useState<Event[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentOrg) {
      setEvents(null);
      return;
    }
    setEvents(null);
    setError(null);
    const unsub = subscribeEvents(
      currentOrg.id,
      (list) => setEvents(list),
      (err) => {
        console.error('Error al suscribir eventos:', err);
        setError('No pudimos cargar los eventos.');
      },
    );
    return unsub;
  }, [currentOrg?.id]);

  if (status !== 'ready' || !currentOrg) {
    return <ListSkeleton />;
  }

  const canCreate = role === 'admin';

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="sr-only">Eventos</h2>
          <p className="text-muted-foreground text-sm">
            Gestiona las parrilladas que organiza{' '}
            <span className="text-foreground font-medium">{currentOrg.name}</span>.
          </p>
        </div>
        {canCreate ? (
          <Button asChild>
            <a href="/dashboard/eventos/nuevo">
              <CalendarPlus className="size-4" aria-hidden="true" />
              Nuevo evento
            </a>
          </Button>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      ) : null}

      {events === null ? (
        <ListSkeleton />
      ) : events.length === 0 ? (
        <EmptyState canCreate={canCreate} />
      ) : (
        <EventRows events={events} />
      )}
    </div>
  );
}

function EventRows({ events }: { events: Event[] }) {
  return (
    <div className="divide-y rounded-xl border">
      <div className="text-muted-foreground hidden grid-cols-[1fr_auto_auto_auto] gap-6 px-6 py-3 text-xs font-medium uppercase tracking-wider md:grid">
        <div>Evento</div>
        <div className="text-right">Stock</div>
        <div className="text-right">Precio</div>
        <div className="w-24 text-right">Estado</div>
      </div>
      {events.map((e) => (
        <a
          key={e.id}
          href={`/dashboard/eventos/${e.id}`}
          className="hover:bg-accent/50 grid grid-cols-[1fr_auto] gap-4 px-6 py-4 transition-colors md:grid-cols-[1fr_auto_auto_auto] md:gap-6"
        >
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-foreground truncate font-medium">{e.name}</p>
            <p className="text-muted-foreground truncate text-sm">
              <time dateTime={e.startAt.toDate().toISOString()}>
                {formatDate(e.startAt.toDate())}
              </time>
              {e.location ? ` · ${e.location}` : null}
            </p>
          </div>

          <div className="text-foreground text-right md:hidden">
            <StatusBadge status={e.status} />
          </div>

          <div className="hidden text-right font-mono text-sm tabular-nums md:block">
            <span className="text-foreground font-medium">{e.stockRemaining}</span>
            <span className="text-muted-foreground">/{e.totalStock}</span>
          </div>
          <div className="text-foreground hidden text-right font-mono text-sm font-medium tabular-nums md:block">
            S/ {e.basePrice.toFixed(2)}
          </div>
          <div className="hidden w-24 justify-end md:flex">
            <StatusBadge status={e.status} />
          </div>
        </a>
      ))}
    </div>
  );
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

function EmptyState({ canCreate }: { canCreate: boolean }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border px-6 py-16 text-center">
      <div className="bg-brand-50 text-brand-600 flex size-12 items-center justify-center rounded-full">
        <PartyPopper className="size-6" aria-hidden="true" />
      </div>
      <div className="flex max-w-[42ch] flex-col gap-2">
        <h3 className="text-foreground text-base font-semibold tracking-tight">
          Aún no tienes eventos
        </h3>
        <p className="text-muted-foreground text-sm text-pretty">
          {canCreate
            ? 'Crea tu primera parrillada: define fecha, precio, stock y empieza a vender.'
            : 'Cuando tu administrador cree un evento, aparecerá aquí.'}
        </p>
      </div>
      {canCreate ? (
        <Button asChild size="sm">
          <a href="/dashboard/eventos/nuevo">
            <CalendarPlus className="size-4" aria-hidden="true" />
            Crear mi primer evento
          </a>
        </Button>
      ) : null}
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="flex flex-col gap-2 rounded-xl border p-6">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 py-2">
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      ))}
    </div>
  );
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('es-PE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
