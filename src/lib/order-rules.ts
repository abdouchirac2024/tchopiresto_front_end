/**
 * TchopiResto — Règles métier des commandes
 *
 * RG-01 à RG-10 : encadrement des transitions d'état et des annulations.
 */

export type OrderStatus =
  | 'draft'
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'served'
  | 'paid'
  | 'completed'
  | 'cancelled'
  | 'refused'
  | 'refunded';

/** Transitions valides : état actuel → états autorisés */
export const VALID_TRANSITIONS: Record<string, OrderStatus[]> = {
  draft:     ['pending', 'cancelled'],
  pending:   ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['ready', 'cancelled'],   // Annulation = manager uniquement
  ready:     ['served', 'cancelled'],   // Annulation = manager uniquement
  served:    ['paid', 'cancelled'],     // Annulation = manager uniquement
  paid:      ['completed', 'refunded'],
  completed: [],
  cancelled: [],
  refused:   [],
  refunded:  [],
};

/** Vérifier si la transition est valide */
export function canTransition(from: string, to: OrderStatus): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

/**
 * Qui peut annuler à chaque état ?
 * Retourne le niveau minimum requis :
 * - 'client'  : le client peut annuler
 * - 'waiter'  : serveur ou supérieur
 * - 'manager' : manager ou admin uniquement
 * - null      : personne ne peut annuler
 */
export function whoCanCancel(status: string): 'client' | 'waiter' | 'manager' | null {
  switch (status) {
    case 'draft':
    case 'pending':
      return 'client';      // Client, serveur, manager, admin
    case 'confirmed':
      return 'waiter';      // Serveur, manager, admin
    case 'preparing':
    case 'ready':
    case 'served':
      return 'manager';     // Manager et admin seulement
    case 'paid':
      return null;           // Pas d'annulation → remboursement
    default:
      return null;
  }
}

/** Niveaux hiérarchiques pour la comparaison */
const ROLE_HIERARCHY: Record<string, number> = {
  client:  0,
  waiter:  1,
  cook:    1,
  cashier: 1,
  manager: 2,
  admin:   3,
};

/** Vérifier si un rôle a le droit d'annuler dans l'état donné */
export function canRoleCancel(role: string, orderStatus: string): boolean {
  const minRole = whoCanCancel(orderStatus);
  if (!minRole) return false;
  return (ROLE_HIERARCHY[role] ?? -1) >= (ROLE_HIERARCHY[minRole] ?? 99);
}

/** Motifs d'annulation prédéfinis */
export const CANCELLATION_REASONS = [
  { code: 'changed_mind',    label: 'Client a changé d\'avis' },
  { code: 'wrong_table',     label: 'Mauvaise table' },
  { code: 'waiter_error',    label: 'Erreur du serveur' },
  { code: 'unavailable',     label: 'Plat indisponible' },
  { code: 'out_of_stock',    label: 'Rupture de stock' },
  { code: 'input_error',     label: 'Erreur de saisie' },
  { code: 'wait_too_long',   label: 'Temps d\'attente trop long' },
  { code: 'duplicate',       label: 'Doublon de commande' },
  { code: 'payment_refused', label: 'Paiement refusé' },
  { code: 'manager_decision',label: 'Annulation par le gérant' },
  { code: 'other',           label: 'Autre (commentaire obligatoire)' },
];
