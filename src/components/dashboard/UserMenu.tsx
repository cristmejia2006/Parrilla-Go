import { LogOut, User as UserIcon, Settings } from 'lucide-react';
import { signOut, type User } from 'firebase/auth';

import { auth } from '@/lib/firebase/client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Props {
  user: User;
}

export function UserMenu({ user }: Props) {
  const displayName = user.displayName?.trim() || user.email?.split('@')[0] || 'Usuario';
  const email = user.email ?? '';
  const initials = toInitials(displayName);

  async function handleSignOut() {
    try {
      await signOut(auth);
    } finally {
      window.location.replace('/login');
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="hover:bg-accent focus-visible:ring-ring/50 focus-visible:border-ring data-[state=open]:bg-accent flex items-center gap-2 rounded-md p-1.5 outline-none transition-colors focus-visible:ring-[3px]">
        <Avatar className="size-8 outline-1 -outline-offset-1 outline-black/5">
          {user.photoURL ? (
            <AvatarImage src={user.photoURL} alt={displayName} />
          ) : null}
          <AvatarFallback className="bg-brand-100 text-brand-700 text-sm font-medium">
            {initials}
          </AvatarFallback>
        </Avatar>
        <span className="text-foreground hidden max-w-[14ch] truncate text-sm font-medium sm:inline">
          {displayName}
        </span>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="flex flex-col gap-0.5">
          <span className="text-foreground text-sm font-medium">{displayName}</span>
          <span className="text-muted-foreground truncate text-xs font-normal">{email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <a href="/dashboard/perfil">
            <UserIcon aria-hidden="true" />
            Mi perfil
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href="/dashboard/ajustes">
            <Settings aria-hidden="true" />
            Ajustes
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onSelect={(e) => {
            e.preventDefault();
            void handleSignOut();
          }}
        >
          <LogOut aria-hidden="true" />
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function toInitials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p.charAt(0).toUpperCase()).join('') || 'U';
}
