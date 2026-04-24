import { useEffect, useState, type ReactNode } from 'react';

import { useAppStore } from '@/lib/app-store';
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { AppSidebar } from './AppSidebar';
import { UserMenu } from './UserMenu';

interface Props {
  title: string;
  children: ReactNode;
}

export default function DashboardShell({ title, children }: Props) {
  const status = useAppStore((s) => s.status);
  const user = useAppStore((s) => s.user);
  const [pathname, setPathname] = useState('/dashboard');

  useEffect(() => {
    setPathname(window.location.pathname);
  }, []);

  // Redirecciones basadas en el estado global de sesión.
  useEffect(() => {
    if (status === 'unauthenticated') {
      const next = encodeURIComponent(window.location.pathname + window.location.search);
      window.location.replace(`/login?next=${next}`);
    } else if (status === 'no-org') {
      window.location.replace('/onboarding');
    }
  }, [status]);

  if (status !== 'ready' || !user) {
    return <LoadingShell />;
  }

  return (
    <SidebarProvider>
      <AppSidebar pathname={pathname} />
      <SidebarInset>
        <header className="bg-background/80 sticky top-0 z-10 flex h-16 shrink-0 items-center gap-3 border-b px-4 backdrop-blur sm:px-6">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="!h-5" />
          <h1 className="text-foreground truncate text-base font-semibold tracking-tight">
            {title}
          </h1>
          <div className="ml-auto">
            <UserMenu user={user} />
          </div>
        </header>

        <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}

function LoadingShell() {
  return (
    <div className="flex min-h-dvh w-full">
      <div className="bg-sidebar border-sidebar-border hidden w-64 shrink-0 flex-col gap-4 border-r p-4 lg:flex">
        <Skeleton className="h-8 w-32" />
        <div className="flex flex-col gap-2 pt-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
      </div>
      <div className="flex flex-1 flex-col">
        <div className="flex h-16 shrink-0 items-center gap-3 border-b px-6">
          <Skeleton className="size-6" />
          <Skeleton className="h-5 w-40" />
          <Skeleton className="ml-auto size-9 rounded-full" />
        </div>
        <div className="flex flex-1 flex-col gap-4 p-8">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    </div>
  );
}
