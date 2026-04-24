import {
  BarChart3,
  CalendarDays,
  ChefHat,
  ClipboardList,
  LayoutDashboard,
  Settings,
  Truck,
  UtensilsCrossed,
  Users,
} from 'lucide-react';
import type { ComponentType, SVGProps } from 'react';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar';
import { useAppStore } from '@/lib/app-store';

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

interface MenuItem {
  label: string;
  href: string;
  icon: Icon;
}

interface MenuGroup {
  label: string;
  items: MenuItem[];
}

const MENU: MenuGroup[] = [
  {
    label: 'Operación',
    items: [
      { label: 'Inicio', href: '/dashboard', icon: LayoutDashboard },
      { label: 'Pedidos', href: '/dashboard/pedidos', icon: ClipboardList },
      { label: 'Cocina', href: '/dashboard/cocina', icon: ChefHat },
      { label: 'Delivery', href: '/dashboard/delivery', icon: Truck },
    ],
  },
  {
    label: 'Gestión',
    items: [
      { label: 'Eventos', href: '/dashboard/eventos', icon: CalendarDays },
      { label: 'Menú', href: '/dashboard/menu', icon: UtensilsCrossed },
      { label: 'Clientes', href: '/dashboard/clientes', icon: Users },
      { label: 'Reportes', href: '/dashboard/reportes', icon: BarChart3 },
    ],
  },
];

interface Props {
  pathname: string;
}

export function AppSidebar({ pathname }: Props) {
  const currentOrg = useAppStore((s) => s.currentOrg);
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-sidebar-border h-16 justify-center border-b px-4">
        <a href="/dashboard" className="flex items-center gap-2">
          <img
            src="/brand/isologo.svg"
            alt="ParrillaGo"
            className="size-8 shrink-0"
          />
          <div className="flex min-w-0 flex-col group-data-[collapsible=icon]:hidden">
            <span className="text-sidebar-foreground truncate text-base font-semibold tracking-tight">
              {currentOrg?.name ?? 'ParrillaGo'}
            </span>
            <span className="text-sidebar-foreground/60 text-xs">ParrillaGo</span>
          </div>
        </a>
      </SidebarHeader>

      <SidebarContent>
        {MENU.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={item.label}
                      >
                        <a href={item.href}>
                          <item.icon className="size-4 shrink-0" aria-hidden="true" />
                          <span>{item.label}</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-sidebar-border border-t">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={isActive(pathname, '/dashboard/ajustes')}
              tooltip="Ajustes"
            >
              <a href="/dashboard/ajustes">
                <Settings className="size-4 shrink-0" aria-hidden="true" />
                <span>Ajustes</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}

function isActive(pathname: string, href: string) {
  if (href === '/dashboard') return pathname === '/dashboard' || pathname === '/dashboard/';
  return pathname === href || pathname.startsWith(href + '/');
}
