// Config de navigation — données pures (sérialisables Server → Client).
// Les icônes sont référencées par un nom (string) et résolues vers le
// composant Lucide côté client dans AppShell (voir NAV_ICONS).

export type NavIconName =
  | 'dashboard'
  | 'tables'
  | 'orders'
  | 'kitchen'
  | 'cashier'
  | 'payments'
  | 'menu'
  | 'categories'
  | 'staff'
  | 'stats'
  | 'promotions'
  | 'roles'
  | 'settings'
  | 'printers'
  | 'backup'
  | 'audit';

export interface NavItem {
  href: string;
  label: string;
  icon: NavIconName;
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

export const WAITER_NAV: NavSection[] = [
  {
    items: [
      { href: '/waiter',        label: 'Dashboard',     icon: 'dashboard' },
      { href: '/waiter/tables', label: 'Plan de salle', icon: 'tables' },
      { href: '/waiter/orders', label: 'Commandes',     icon: 'orders' },
    ],
  },
];

export const KITCHEN_NAV: NavSection[] = [
  {
    items: [
      { href: '/kitchen', label: 'Commandes', icon: 'kitchen' },
    ],
  },
];

export const CASHIER_NAV: NavSection[] = [
  {
    items: [
      { href: '/cashier',          label: 'Caisse',    icon: 'cashier' },
      { href: '/cashier/payments', label: 'Paiements', icon: 'payments' },
    ],
  },
];

export const MANAGER_NAV: NavSection[] = [
  {
    items: [
      { href: '/manager',            label: 'Dashboard',    icon: 'dashboard' },
      { href: '/manager/menu',       label: 'Menu / Plats', icon: 'menu' },
      { href: '/manager/categories', label: 'Catégories',   icon: 'categories' },
      { href: '/manager/tables',     label: 'Tables',       icon: 'tables' },
      { href: '/manager/staff',      label: 'Personnel',    icon: 'staff' },
      { href: '/manager/stats',      label: 'Statistiques', icon: 'stats' },
      { href: '/manager/promotions', label: 'Promotions',   icon: 'promotions' },
    ],
  },
];

export const ADMIN_NAV: NavSection[] = [
  {
    items: [
      { href: '/admin',          label: 'Dashboard',   icon: 'dashboard' },
      { href: '/admin/roles',    label: 'Rôles',       icon: 'roles' },
      { href: '/admin/settings', label: 'Paramètres',  icon: 'settings' },
      { href: '/admin/printers', label: 'Imprimantes', icon: 'printers' },
      { href: '/admin/backup',   label: 'Sauvegardes', icon: 'backup' },
      { href: '/admin/audit',    label: 'Journal',     icon: 'audit' },
    ],
  },
];

export function getNavForRole(role: string): NavSection[] {
  switch (role) {
    case 'waiter':  return WAITER_NAV;
    case 'cook':    return KITCHEN_NAV;
    case 'cashier': return CASHIER_NAV;
    case 'manager': return MANAGER_NAV;
    case 'admin':   return ADMIN_NAV;
    default:        return [];
  }
}
