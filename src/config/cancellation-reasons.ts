export const CANCELLATION_REASONS = [
  { code: 'changed_mind',     label: 'Client a changé d\'avis' },
  { code: 'wrong_table',      label: 'Mauvaise table' },
  { code: 'waiter_error',     label: 'Erreur du serveur' },
  { code: 'unavailable',      label: 'Plat indisponible' },
  { code: 'out_of_stock',     label: 'Rupture de stock' },
  { code: 'input_error',      label: 'Erreur de saisie' },
  { code: 'wait_too_long',    label: 'Temps d\'attente trop long' },
  { code: 'duplicate',        label: 'Doublon de commande' },
  { code: 'payment_refused',  label: 'Paiement refusé' },
  { code: 'manager_decision', label: 'Annulation par le gérant' },
  { code: 'other',            label: 'Autre (commentaire obligatoire)' },
] as const;
