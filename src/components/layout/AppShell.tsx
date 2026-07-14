'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  UtensilsCrossed,
  ChefHat,
  CreditCard,
  BarChart3,
  Shield,
  Tag,
  Grid3X3,
  Users,
  Percent,
  ScrollText,
  Settings,
  HardDrive,
  Printer,
  Menu,
  X,
  LogOut,
  Bell,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import type { NavSection, NavIconName } from '@/config/navigation';

// Résolution du nom d'icône (string, sérialisable) vers le composant Lucide.
const NAV_ICONS: Record<NavIconName, LucideIcon> = {
  dashboard: LayoutDashboard,
  tables: Grid3X3,
  orders: ScrollText,
  kitchen: ChefHat,
  cashier: CreditCard,
  payments: CreditCard,
  menu: UtensilsCrossed,
  categories: Tag,
  staff: Users,
  stats: BarChart3,
  promotions: Percent,
  roles: Shield,
  settings: Settings,
  printers: Printer,
  backup: HardDrive,
  audit: ScrollText,
};

interface AppShellProps {
  children: React.ReactNode;
  nav: NavSection[];
  title: string;
  roleLabel: string;
  userName?: string;
}

export function AppShell({ children, nav, title, roleLabel, userName }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuthStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  function toggleNav() {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      setCollapsed((c) => !c);
    } else {
      setMobileOpen((o) => !o);
    }
  }

  function handleLogout() {
    logout();
    router.push('/login');
  }

  return (
    <div className="min-h-screen bg-sand-50 flex">
      {/* ─── Sidebar desktop (repliable) ─── */}
      <aside
        className={cn(
          'hidden lg:flex lg:flex-col bg-sand-900 text-white transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-hidden shrink-0',
          collapsed ? 'lg:w-0' : 'lg:w-64'
        )}
      >
        <div className="w-64 flex flex-col h-full">
          <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
            <div className="w-9 h-9 rounded-xl bg-tchop-600 flex items-center justify-center shadow-card shrink-0">
              <UtensilsCrossed className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="font-display font-bold text-sm truncate">TchopiResto</p>
              <p className="text-xs text-sand-400 truncate">{roleLabel}</p>
            </div>
          </div>

          <SidebarNav nav={nav} pathname={pathname} />

          <div className="px-3 py-4 border-t border-white/10">
            <div className="flex items-center gap-3 px-3 py-2">
              <div className="w-8 h-8 rounded-full bg-tchop-700 flex items-center justify-center text-xs font-bold shrink-0">
                {userName?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{userName || 'Utilisateur'}</p>
                <p className="text-xs text-sand-400 truncate">{roleLabel}</p>
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 rounded-lg hover:bg-white/10 text-sand-400 hover:text-white transition-colors"
                title="Déconnexion"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* ─── Overlay mobile (toujours monté, animé) ─── */}
      <div className={cn('fixed inset-0 z-50 lg:hidden', mobileOpen ? '' : 'pointer-events-none')}>
        <div
          className={cn('absolute inset-0 bg-black/50 transition-opacity duration-300', mobileOpen ? 'opacity-100' : 'opacity-0')}
          onClick={() => setMobileOpen(false)}
        />
        <aside
          className={cn(
            'absolute left-0 top-0 bottom-0 w-72 bg-sand-900 text-white flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-tchop-600 flex items-center justify-center">
                <UtensilsCrossed className="w-4 h-4" />
              </div>
              <span className="font-display font-bold text-sm">TchopiResto</span>
            </div>
            <button onClick={() => setMobileOpen(false)} className="p-1 text-sand-400 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <SidebarNav nav={nav} pathname={pathname} onNavigate={() => setMobileOpen(false)} />

          <div className="px-3 py-4 border-t border-white/10">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-sand-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              <LogOut className="w-[18px] h-[18px]" />
              Déconnexion
            </button>
          </div>
        </aside>
      </div>

      {/* ─── Contenu principal ─── */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-sand-100">
          <div className="flex items-center justify-between px-4 lg:px-6 py-3">
            <div className="flex items-center gap-3">
              <button
                onClick={toggleNav}
                className="p-2 rounded-xl hover:bg-sand-100 text-sand-600 transition-colors active:scale-90"
                aria-label="Basculer le menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <h1 className="font-display font-bold text-lg text-sand-900 truncate">{title}</h1>
            </div>

            <div className="flex items-center gap-2">
              <button className="relative p-2 rounded-xl hover:bg-sand-100 text-sand-500 transition-colors">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-fire-500 border-2 border-white" />
              </button>
            </div>
          </div>
        </header>

        {/* Contenu — transition douce au changement de page */}
        <main key={pathname} className="flex-1 p-4 lg:p-6 animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}

/** Liste de navigation partagée (desktop + mobile). */
function SidebarNav({
  nav,
  pathname,
  onNavigate,
}: {
  nav: NavSection[];
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex-1 py-4 px-3 space-y-6 overflow-y-auto">
      {nav.map((section, si) => (
        <div key={si}>
          {section.title && (
            <p className="px-3 mb-2 text-[11px] uppercase tracking-wider text-sand-500 font-semibold">
              {section.title}
            </p>
          )}
          <div className="space-y-0.5">
            {section.items.map((item) => {
              const active = pathname === item.href;
              const Icon = NAV_ICONS[item.icon];
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    'group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all',
                    active
                      ? 'bg-tchop-600 text-white font-medium shadow-card'
                      : 'text-sand-300 hover:text-white hover:bg-white/5'
                  )}
                >
                  <Icon className={cn('w-[18px] h-[18px] shrink-0 transition-transform', !active && 'group-hover:scale-110')} />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
