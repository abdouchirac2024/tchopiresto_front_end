import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🇨🇲 TchopiResto — Initialisation de la base de données...\n');

  // ─── Restaurant ─────────────────────────
  await prisma.restaurant.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: 'TchopiResto',
      currency: 'XAF',
      locale: 'fr-CM',
      taxRate: 19.25,
      taxLabel: 'TVA',
      phone: '+237 6XX XXX XXX',
    },
  });

  // ─── Rôles ──────────────────────────────
  const roles = [
    { name: 'admin',   label: 'Administrateur' },
    { name: 'manager', label: 'Gérant' },
    { name: 'waiter',  label: 'Serveur' },
    { name: 'cook',    label: 'Cuisinier' },
    { name: 'cashier', label: 'Caissier' },
    { name: 'client',  label: 'Client' },
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: {},
      create: role,
    });
  }

  // ─── Permissions ────────────────────────
  const permissions = [
    { code: 'menu.view',          label: 'Voir le menu' },
    { code: 'order.create',       label: 'Créer une commande' },
    { code: 'order.view',         label: 'Voir les commandes' },
    { code: 'order.update',       label: 'Modifier une commande' },
    { code: 'order.cancel',       label: 'Annuler une commande (selon état)' },
    { code: 'order.cancel.force', label: 'Annuler (tous états)' },
    { code: 'order.status',       label: 'Changer le statut' },
    { code: 'kitchen.view',       label: 'Voir les commandes cuisine' },
    { code: 'kitchen.update',     label: 'Mettre à jour la cuisine' },
    { code: 'payment.create',     label: 'Encaisser' },
    { code: 'payment.refund',     label: 'Rembourser' },
    { code: 'product.manage',     label: 'Gérer les produits' },
    { code: 'category.manage',    label: 'Gérer les catégories' },
    { code: 'table.manage',       label: 'Gérer les tables' },
    { code: 'user.manage',        label: 'Gérer les utilisateurs' },
    { code: 'stats.view',         label: 'Consulter les statistiques' },
    { code: 'audit.view',         label: 'Consulter le journal d\'audit' },
    { code: 'settings.manage',    label: 'Gérer les paramètres' },
    { code: 'backup.manage',      label: 'Sauvegardes et restauration' },
  ];

  for (const perm of permissions) {
    await prisma.permission.upsert({
      where: { code: perm.code },
      update: {},
      create: perm,
    });
  }

  // ─── Liaison Rôles ↔ Permissions ─────────
  const rolePerms: Record<string, string[]> = {
    admin:   permissions.map(p => p.code), // Toutes
    manager: [
      'menu.view', 'order.create', 'order.view', 'order.update',
      'order.cancel', 'order.cancel.force', 'order.status',
      'kitchen.view', 'payment.create', 'payment.refund',
      'product.manage', 'category.manage', 'table.manage',
      'user.manage', 'stats.view', 'audit.view',
    ],
    waiter: [
      'menu.view', 'order.create', 'order.view', 'order.update',
      'order.cancel', 'order.status', 'payment.create',
    ],
    cook: [
      'menu.view', 'kitchen.view', 'kitchen.update', 'order.view',
    ],
    cashier: [
      'menu.view', 'order.view', 'payment.create', 'payment.refund',
    ],
    client: [
      'menu.view', 'order.create', 'order.cancel',
    ],
  };

  for (const [roleName, permCodes] of Object.entries(rolePerms)) {
    const role = await prisma.role.findUnique({ where: { name: roleName } });
    if (!role) continue;
    for (const code of permCodes) {
      const perm = await prisma.permission.findUnique({ where: { code } });
      if (!perm) continue;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: perm.id } },
        update: {},
        create: { roleId: role.id, permissionId: perm.id },
      });
    }
  }

  // ─── Utilisateurs par défaut ─────────────
  const adminRole = await prisma.role.findUnique({ where: { name: 'admin' } });
  const waiterRole = await prisma.role.findUnique({ where: { name: 'waiter' } });
  const cookRole = await prisma.role.findUnique({ where: { name: 'cook' } });
  const cashierRole = await prisma.role.findUnique({ where: { name: 'cashier' } });

  const hash = await bcrypt.hash('tchop2026', 10);

  const users = [
    { name: 'Admin TchopiResto', username: 'admin',   roleId: adminRole!.id },
    { name: 'Jean Serveur',      username: 'jean',    roleId: waiterRole!.id },
    { name: 'Marie Cuisine',     username: 'marie',   roleId: cookRole!.id },
    { name: 'Paul Caisse',       username: 'paul',    roleId: cashierRole!.id },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { username: u.username },
      update: {},
      create: { ...u, passwordHash: hash },
    });
  }

  // ─── Moyens de paiement ──────────────────
  const methods = [
    { code: 'cash',         label: 'Espèces',       icon: '💵', sortOrder: 1 },
    { code: 'mtn_momo',     label: 'MTN MoMo',      icon: '📱', sortOrder: 2 },
    { code: 'orange_money', label: 'Orange Money',   icon: '📱', sortOrder: 3 },
    { code: 'card',         label: 'Carte bancaire', icon: '💳', sortOrder: 4 },
  ];

  for (const m of methods) {
    await prisma.paymentMethod.upsert({
      where: { code: m.code },
      update: {},
      create: m,
    });
  }

  // ─── Tables ──────────────────────────────
  for (let i = 1; i <= 12; i++) {
    await prisma.table.upsert({
      where: { number: i },
      update: {},
      create: {
        number: i,
        label: i <= 8 ? `Salle ${i}` : `Terrasse ${i - 8}`,
        seats: i <= 8 ? 4 : 6,
        posX: ((i - 1) % 4) * 25 + 10,
        posY: Math.floor((i - 1) / 4) * 30 + 10,
      },
    });
  }

  // ─── Catégories ──────────────────────────
  const categories = [
    { name: 'Entrées',      slug: 'entrees',    icon: '🥗', sortOrder: 1 },
    { name: 'Plats',        slug: 'plats',       icon: '🍽️', sortOrder: 2 },
    { name: 'Grillades',    slug: 'grillades',   icon: '🔥', sortOrder: 3 },
    { name: 'Poissons',     slug: 'poissons',    icon: '🐟', sortOrder: 4 },
    { name: 'Accompagnements', slug: 'accompagnements', icon: '🍚', sortOrder: 5 },
    { name: 'Boissons',     slug: 'boissons',    icon: '🥤', sortOrder: 6 },
    { name: 'Desserts',     slug: 'desserts',    icon: '🍰', sortOrder: 7 },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }

  // ─── Produits (menu camerounais) ─────────
  const plats = await prisma.category.findUnique({ where: { slug: 'plats' } });
  const grillades = await prisma.category.findUnique({ where: { slug: 'grillades' } });
  const boissons = await prisma.category.findUnique({ where: { slug: 'boissons' } });
  const entrees = await prisma.category.findUnique({ where: { slug: 'entrees' } });

  const products = [
    { categoryId: plats!.id, name: 'Ndolé',             slug: 'ndole',             price: 3500, description: 'Ndolé aux crevettes et viande, accompagné de plantain', prepTime: 20 },
    { categoryId: plats!.id, name: 'Eru',                slug: 'eru',               price: 3000, description: 'Eru traditionnel avec waterleaf et viande fumée', prepTime: 25 },
    { categoryId: plats!.id, name: 'Poulet DG',          slug: 'poulet-dg',         price: 4000, description: 'Poulet Directeur Général avec plantain frit et légumes', prepTime: 30 },
    { categoryId: plats!.id, name: 'Koki',               slug: 'koki',              price: 2500, description: 'Gâteau de haricot noir cuit à la vapeur dans des feuilles de bananier', prepTime: 15 },
    { categoryId: grillades!.id, name: 'Brochettes de bœuf', slug: 'brochettes-boeuf', price: 2000, description: '6 brochettes de bœuf grillées aux épices', prepTime: 15 },
    { categoryId: grillades!.id, name: 'Poisson braisé',     slug: 'poisson-braise',   price: 5000, description: 'Bar entier braisé aux épices camerounaises', prepTime: 25 },
    { categoryId: grillades!.id, name: 'Soya',               slug: 'soya',             price: 1500, description: 'Brochettes de bœuf épicées à la camerounaise', prepTime: 10 },
    { categoryId: entrees!.id, name: 'Beignets haricot',     slug: 'beignets-haricot', price: 500,  description: 'Beignets de haricot croustillants (accra)', prepTime: 10 },
    { categoryId: entrees!.id, name: 'Beignets farine',      slug: 'beignets-farine',  price: 500,  description: 'Puff-puff sucrés', prepTime: 10 },
    { categoryId: boissons!.id, name: 'Jus de fruits frais', slug: 'jus-fruits',       price: 1000, description: 'Mangue, ananas, goyave ou cocktail', prepTime: 5 },
    { categoryId: boissons!.id, name: 'Bière 33 Export',     slug: 'biere-33',         price: 800,  description: 'Bière locale 33cl', prepTime: 2 },
    { categoryId: boissons!.id, name: 'Top Pamplemousse',    slug: 'top-pamplemousse', price: 500,  description: 'Soda camerounais', prepTime: 2 },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: p,
    });
  }

  console.log('✅ Base de données initialisée avec succès !');
  console.log('   → 6 rôles, 4 utilisateurs, 12 tables, 7 catégories, 12 produits');
  console.log('   → Mot de passe par défaut : tchop2026');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
