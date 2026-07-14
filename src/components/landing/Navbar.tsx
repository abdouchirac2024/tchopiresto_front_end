'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { UtensilsCrossed, LogIn, Menu, X, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '#features', label: 'Fonctionnalités' },
  { href: '#showcase', label: 'Aperçu' },
  { href: '#spaces', label: 'Espaces' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Ferme le menu mobile si on repasse en desktop
  useEffect(() => {
    if (!open) return;
    const onResize = () => window.innerWidth >= 768 && setOpen(false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 sm:px-4">
      <div
        className={cn(
          'mx-auto transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          scrolled ? 'mt-3 max-w-5xl' : 'mt-0 max-w-6xl'
        )}
      >
        <div
          className={cn(
            'flex items-center justify-between h-14 sm:h-16 px-3 sm:px-5 transition-all duration-500',
            scrolled
              ? 'rounded-2xl bg-white/80 backdrop-blur-xl shadow-float border border-sand-200/70'
              : 'rounded-2xl bg-transparent border border-transparent'
          )}
        >
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-tchop-600 text-white flex items-center justify-center shadow-card transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight">
              Tchopi<span className="text-tchop-600">Resto</span>
            </span>
          </Link>

          {/* Liens desktop */}
          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="relative group text-sm font-medium text-sand-600 hover:text-sand-900 transition-colors"
              >
                {l.label}
                <span className="absolute -bottom-1.5 left-0 h-0.5 w-0 rounded-full bg-tchop-600 transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-tchop-600 text-white text-sm font-medium hover:bg-tchop-700 hover:gap-2.5 transition-all shadow-card group"
            >
              <LogIn className="w-4 h-4" />
              Connexion
              <ArrowRight className="w-0 group-hover:w-4 h-4 overflow-hidden transition-all duration-300" />
            </Link>
            <button
              onClick={() => setOpen((o) => !o)}
              className="md:hidden p-2 rounded-lg hover:bg-sand-100 text-sand-700 transition-colors"
              aria-label="Menu"
              aria-expanded={open}
            >
              <span className="relative block w-6 h-6">
                <Menu
                  className={cn(
                    'absolute inset-0 w-6 h-6 transition-all duration-300',
                    open ? 'opacity-0 rotate-90 scale-50' : 'opacity-100 rotate-0 scale-100'
                  )}
                />
                <X
                  className={cn(
                    'absolute inset-0 w-6 h-6 transition-all duration-300',
                    open ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-50'
                  )}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Menu mobile */}
        <div
          className={cn(
            'md:hidden overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
            open ? 'max-h-80 opacity-100 mt-2' : 'max-h-0 opacity-0 mt-0'
          )}
        >
          <div className="rounded-2xl bg-white/90 backdrop-blur-xl shadow-float border border-sand-200/70 p-3 space-y-1">
            {NAV_LINKS.map((l, i) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                style={{ transitionDelay: open ? `${i * 60 + 80}ms` : '0ms' }}
                className={cn(
                  'block px-3 py-2.5 rounded-xl text-sm font-medium text-sand-700 hover:bg-sand-100 transition-all duration-300',
                  open ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2'
                )}
              >
                {l.label}
              </a>
            ))}
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium bg-tchop-600 text-white mt-1"
            >
              <LogIn className="w-4 h-4" />
              Connexion personnel
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
