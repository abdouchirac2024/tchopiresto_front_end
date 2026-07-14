/** Permission codes used across the app */
export const PERMISSIONS = {
  MENU_VIEW:         'menu.view',
  ORDER_CREATE:      'order.create',
  ORDER_VIEW:        'order.view',
  ORDER_UPDATE:      'order.update',
  ORDER_CANCEL:      'order.cancel',
  ORDER_CANCEL_FORCE:'order.cancel.force',
  ORDER_STATUS:      'order.status',
  KITCHEN_VIEW:      'kitchen.view',
  KITCHEN_UPDATE:    'kitchen.update',
  PAYMENT_CREATE:    'payment.create',
  PAYMENT_REFUND:    'payment.refund',
  PRODUCT_MANAGE:    'product.manage',
  CATEGORY_MANAGE:   'category.manage',
  TABLE_MANAGE:      'table.manage',
  USER_MANAGE:       'user.manage',
  STATS_VIEW:        'stats.view',
  AUDIT_VIEW:        'audit.view',
  SETTINGS_MANAGE:   'settings.manage',
  BACKUP_MANAGE:     'backup.manage',
} as const;

/** Quick role-based check (fallback if DB permissions not loaded) */
export const ROLE_PERMISSIONS: Record<string, string[]> = {
  admin: Object.values(PERMISSIONS),
  manager: [
    PERMISSIONS.MENU_VIEW, PERMISSIONS.ORDER_CREATE, PERMISSIONS.ORDER_VIEW,
    PERMISSIONS.ORDER_UPDATE, PERMISSIONS.ORDER_CANCEL, PERMISSIONS.ORDER_CANCEL_FORCE,
    PERMISSIONS.ORDER_STATUS, PERMISSIONS.KITCHEN_VIEW, PERMISSIONS.PAYMENT_CREATE,
    PERMISSIONS.PAYMENT_REFUND, PERMISSIONS.PRODUCT_MANAGE, PERMISSIONS.CATEGORY_MANAGE,
    PERMISSIONS.TABLE_MANAGE, PERMISSIONS.USER_MANAGE, PERMISSIONS.STATS_VIEW,
    PERMISSIONS.AUDIT_VIEW,
  ],
  waiter: [
    PERMISSIONS.MENU_VIEW, PERMISSIONS.ORDER_CREATE, PERMISSIONS.ORDER_VIEW,
    PERMISSIONS.ORDER_UPDATE, PERMISSIONS.ORDER_CANCEL, PERMISSIONS.ORDER_STATUS,
    PERMISSIONS.PAYMENT_CREATE,
  ],
  cook: [
    PERMISSIONS.MENU_VIEW, PERMISSIONS.KITCHEN_VIEW, PERMISSIONS.KITCHEN_UPDATE,
    PERMISSIONS.ORDER_VIEW,
  ],
  cashier: [
    PERMISSIONS.MENU_VIEW, PERMISSIONS.ORDER_VIEW, PERMISSIONS.PAYMENT_CREATE,
    PERMISSIONS.PAYMENT_REFUND,
  ],
  client: [
    PERMISSIONS.MENU_VIEW, PERMISSIONS.ORDER_CREATE, PERMISSIONS.ORDER_CANCEL,
  ],
};

export function hasPermission(role: string, permission: string): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}
