'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

type Direction = 'up' | 'down' | 'left' | 'right' | 'none';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Délai d'apparition en ms (pour créer un effet de cascade) */
  delay?: number;
  /** Direction d'entrée */
  from?: Direction;
  /** Rejouer à chaque passage (sinon une seule fois) */
  once?: boolean;
}

const HIDDEN: Record<Direction, string> = {
  up: 'opacity-0 translate-y-8',
  down: 'opacity-0 -translate-y-8',
  left: 'opacity-0 translate-x-8',
  right: 'opacity-0 -translate-x-8',
  none: 'opacity-0',
};

/**
 * Enveloppe un contenu et le révèle en douceur quand il entre dans le viewport.
 * Motion désactivée automatiquement si l'utilisateur préfère moins d'animations.
 */
export function Reveal({ children, className, delay = 0, from = 'up', once = true }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setVisible(false);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [once]);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        'transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
        visible ? 'opacity-100 translate-x-0 translate-y-0' : HIDDEN[from],
        // Accessibilité : pas d'animation si l'utilisateur le demande
        'motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-x-0 motion-reduce:translate-y-0',
        className
      )}
    >
      {children}
    </div>
  );
}
