import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merge Tailwind classes safely */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format price in XAF */
export function formatPrice(amount: number, currency = 'XAF'): string {
  return new Intl.NumberFormat('fr-CM', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Format date / time */
export function formatDateTime(date: string | Date): string {
  return new Intl.DateTimeFormat('fr-CM', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(date));
}

export function formatTime(date: string | Date): string {
  return new Intl.DateTimeFormat('fr-CM', {
    timeStyle: 'short',
  }).format(new Date(date));
}

/** Time elapsed since a date */
export function timeAgo(date: string | Date): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}min`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h${minutes % 60}min`;
}

/** Generate a short order number */
export function generateOrderNo(): string {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(Math.random() * 9000 + 1000);
  return `CMD-${day}-${rand}`;
}

/** Status label mapping */
export const ORDER_STATUS_LABELS: Record<string, string> = {
  draft:     'Brouillon',
  pending:   'En attente',
  confirmed: 'Confirmée',
  preparing: 'En préparation',
  ready:     'Prête',
  served:    'Servie',
  paid:      'Payée',
  completed: 'Terminée',
  cancelled: 'Annulée',
  refused:   'Refusée',
  refunded:  'Remboursée',
};

/** Status color class mapping */
export const ORDER_STATUS_COLORS: Record<string, string> = {
  draft:     'badge-pending',
  pending:   'badge-pending',
  confirmed: 'badge-confirmed',
  preparing: 'badge-preparing',
  ready:     'badge-ready',
  served:    'badge-served',
  paid:      'badge-paid',
  completed: 'badge-paid',
  cancelled: 'badge-cancelled',
  refused:   'badge-cancelled',
  refunded:  'badge-cancelled',
};
