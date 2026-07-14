export const ORDER_STATUSES = [
  { key: 'draft',     label: 'Brouillon',       color: 'sand' },
  { key: 'pending',   label: 'En attente',      color: 'gold' },
  { key: 'confirmed', label: 'Confirmée',       color: 'tchop' },
  { key: 'preparing', label: 'En préparation',  color: 'gold' },
  { key: 'ready',     label: 'Prête',           color: 'tchop' },
  { key: 'served',    label: 'Servie',          color: 'tchop' },
  { key: 'paid',      label: 'Payée',           color: 'sand' },
  { key: 'completed', label: 'Terminée',        color: 'sand' },
  { key: 'cancelled', label: 'Annulée',         color: 'fire' },
  { key: 'refused',   label: 'Refusée',         color: 'fire' },
  { key: 'refunded',  label: 'Remboursée',      color: 'fire' },
] as const;
