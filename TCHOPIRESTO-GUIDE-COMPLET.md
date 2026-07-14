# 🇨🇲 TchopiResto — Guide Complet du Projet

### Système de gestion de restaurant 100 % local · Cameroun

**« Tchop » = manger en pidgin camerounais — TchopiResto, c'est la commande facile à table.**

---

## Identité du projet

| Élément | Valeur |
|---------|--------|
| Nom | **TchopiResto** |
| Slogan | *« Commandez, on tchop ! »* |
| Type | Application web locale de gestion de restaurant (LAN, sans Internet) |
| Stack | Next.js 15 (App Router) · Tailwind CSS · Prisma · SQLite · Socket.IO · Electron |
| Origine | Cameroun 🇨🇲 |

---

## 1. Palette de couleurs

Inspirée du Cameroun : **vert tropical** (forêts), **or chaud** (soleil, hospitalité), **rouge énergie** (dynamisme).

### Couleurs principales

| Rôle | Nom | Hex | Usage |
|------|-----|-----|-------|
| **Primary** | Vert Tropical | `#047857` | Boutons principaux, navigation, succès |
| **Primary Dark** | Vert Forêt | `#065F46` | Hover, sidebar |
| **Primary Light** | Vert Menthe | `#D1FAE5` | Backgrounds légers, badges |
| **Secondary** | Or Cameroun | `#D97706` | Accents, alertes douces, badges VIP |
| **Secondary Light** | Or Pâle | `#FEF3C7` | Notifications, fond info |
| **Accent** | Rouge Feu | `#DC2626` | Urgences, annulations, badges rouges |
| **Accent Light** | Rouge Pâle | `#FEE2E2` | Fond erreur |
| **Neutral 50** | Crème | `#FAFAF9` | Background principal |
| **Neutral 100** | Sable | `#F5F5F4` | Cards, sections |
| **Neutral 200** | Gris Chaud | `#E7E5E4` | Bordures |
| **Neutral 700** | Charbon | `#44403C` | Texte secondaire |
| **Neutral 900** | Nuit | `#1C1917` | Texte principal, mode sombre |

### Tailwind config (extrait)

```js
colors: {
  tchop: {
    50:  '#D1FAE5',
    100: '#A7F3D0',
    200: '#6EE7B7',
    300: '#34D399',
    400: '#10B981',
    500: '#059669',
    600: '#047857',  // PRIMARY
    700: '#065F46',
    800: '#064E3B',
    900: '#022C22',
  },
  gold: {
    50:  '#FFFBEB',
    100: '#FEF3C7',
    200: '#FDE68A',
    400: '#FBBF24',
    500: '#F59E0B',
    600: '#D97706',  // SECONDARY
    700: '#B45309',
  },
  fire: {
    50:  '#FEF2F2',
    100: '#FEE2E2',
    500: '#EF4444',
    600: '#DC2626',  // ACCENT
    700: '#B91C1C',
  }
}
```

### Typographie

| Rôle | Font | Fallback |
|------|------|----------|
| Display / Titres | **Outfit** (Google Fonts) | system-ui, sans-serif |
| Body | **Inter** (Google Fonts) | system-ui, sans-serif |
| Mono / Code | **JetBrains Mono** | monospace |

---

## 2. Architecture technique globale

```text
┌──────────────────────────────────────────────────────────────────────┐
│                     APPLICATION ELECTRON                             │
│                                                                      │
│  ┌─────────────────────┐    ┌──────────────────────────────────┐    │
│  │   Next.js 15 App    │    │   Serveur Socket.IO              │    │
│  │   (App Router)      │    │   (temps réel)                   │    │
│  │                     │    └──────────────────────────────────┘    │
│  │  ┌───────────────┐  │                                            │
│  │  │  Pages/UI     │  │    ┌──────────────────────────────────┐    │
│  │  │  Tailwind CSS │  │    │   SQLite (restaurant.db)         │    │
│  │  └───────────────┘  │    │   via Prisma ORM                 │    │
│  │                     │    └──────────────────────────────────┘    │
│  │  ┌───────────────┐  │                                            │
│  │  │  API Routes   │  │                                            │
│  │  │  /api/*       │  │                                            │
│  │  └───────────────┘  │                                            │
│  └─────────────────────┘                                            │
└──────────────────────────────────────────────────────────────────────┘
                              │
            Wi-Fi local (192.168.x.x)
                              │
        ┌─────────────────────┼──────────────────────┐
        │                     │                      │
  📱 Client              📱 Serveur            🖥️ Cuisine
  (navigateur)           (tablette)            (écran KDS)
```

---

## 3. Structure complète du projet

```text
tchopiresto/
│
├── README.md
├── TCHOPIRESTO-GUIDE-COMPLET.md      ← ce document
│
├── package.json
├── next.config.ts
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.mjs
├── .env.local
├── .gitignore
│
├── prisma/
│   ├── schema.prisma                 ← Schéma complet (25+ tables)
│   ├── seed.ts                       ← Données initiales
│   └── migrations/
│
├── electron/
│   ├── main.ts                       ← Point d'entrée Electron
│   ├── preload.ts
│   └── package.json
│
├── public/
│   ├── logo.svg
│   ├── favicon.ico
│   └── images/
│       ├── placeholder-dish.png
│       └── hero-bg.jpg
│
├── src/
│   │
│   ├── app/                          ← App Router Next.js
│   │   ├── layout.tsx                ← Layout racine (fonts, providers)
│   │   ├── page.tsx                  ← Accueil / splash
│   │   ├── globals.css               ← Styles globaux + Tailwind
│   │   │
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   │
│   │   ├── table/
│   │   │   └── [tableId]/
│   │   │       ├── page.tsx          ← Menu client (après scan QR)
│   │   │       ├── cart/
│   │   │       │   └── page.tsx      ← Panier
│   │   │       ├── order/
│   │   │       │   └── page.tsx      ← Suivi de commande
│   │   │       └── layout.tsx        ← Layout client (sans auth)
│   │   │
│   │   ├── waiter/
│   │   │   ├── page.tsx              ← Dashboard serveur
│   │   │   ├── tables/
│   │   │   │   └── page.tsx          ← Plan de salle
│   │   │   ├── orders/
│   │   │   │   ├── page.tsx          ← Liste commandes
│   │   │   │   └── [orderId]/
│   │   │   │       └── page.tsx      ← Détail commande
│   │   │   └── layout.tsx
│   │   │
│   │   ├── kitchen/
│   │   │   ├── page.tsx              ← KDS (Kitchen Display)
│   │   │   └── layout.tsx
│   │   │
│   │   ├── cashier/
│   │   │   ├── page.tsx              ← Poste caisse
│   │   │   ├── payments/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   │
│   │   ├── manager/
│   │   │   ├── page.tsx              ← Dashboard manager
│   │   │   ├── menu/
│   │   │   │   ├── page.tsx          ← Gestion des plats
│   │   │   │   └── [productId]/
│   │   │   │       └── page.tsx
│   │   │   ├── categories/
│   │   │   │   └── page.tsx
│   │   │   ├── tables/
│   │   │   │   └── page.tsx
│   │   │   ├── staff/
│   │   │   │   └── page.tsx
│   │   │   ├── stats/
│   │   │   │   └── page.tsx
│   │   │   ├── promotions/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   │
│   │   ├── admin/
│   │   │   ├── page.tsx              ← Dashboard admin
│   │   │   ├── roles/
│   │   │   │   └── page.tsx
│   │   │   ├── settings/
│   │   │   │   └── page.tsx
│   │   │   ├── printers/
│   │   │   │   └── page.tsx
│   │   │   ├── backup/
│   │   │   │   └── page.tsx
│   │   │   ├── audit/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   │
│   │   └── api/
│   │       ├── auth/
│   │       │   ├── login/route.ts
│   │       │   ├── logout/route.ts
│   │       │   └── me/route.ts
│   │       ├── menu/route.ts
│   │       ├── categories/route.ts
│   │       ├── products/
│   │       │   ├── route.ts
│   │       │   └── [id]/route.ts
│   │       ├── tables/
│   │       │   ├── route.ts
│   │       │   └── [id]/route.ts
│   │       ├── orders/
│   │       │   ├── route.ts
│   │       │   ├── [id]/route.ts
│   │       │   └── [id]/
│   │       │       ├── status/route.ts
│   │       │       ├── cancel/route.ts
│   │       │       └── items/
│   │       │           ├── route.ts
│   │       │           └── [itemId]/route.ts
│   │       ├── payments/
│   │       │   ├── route.ts
│   │       │   └── [id]/
│   │       │       └── refund/route.ts
│   │       ├── admin/
│   │       │   ├── users/route.ts
│   │       │   ├── stats/route.ts
│   │       │   ├── audit/route.ts
│   │       │   ├── backup/route.ts
│   │       │   └── restore/route.ts
│   │       ├── qrcode/
│   │       │   └── [tableId]/route.ts
│   │       └── socket/route.ts
│   │
│   ├── components/
│   │   ├── ui/                       ← Composants de base (design system)
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Toast.tsx
│   │   │   ├── Spinner.tsx
│   │   │   ├── Avatar.tsx
│   │   │   ├── Table.tsx
│   │   │   ├── Tabs.tsx
│   │   │   └── Sidebar.tsx
│   │   │
│   │   ├── layout/
│   │   │   ├── AppShell.tsx          ← Shell pour les espaces staff
│   │   │   ├── ClientShell.tsx       ← Shell pour l'espace client
│   │   │   ├── Header.tsx
│   │   │   ├── Nav.tsx
│   │   │   └── Footer.tsx
│   │   │
│   │   ├── client/
│   │   │   ├── MenuGrid.tsx
│   │   │   ├── ProductCard.tsx
│   │   │   ├── CategoryFilter.tsx
│   │   │   ├── CartDrawer.tsx
│   │   │   ├── CartItem.tsx
│   │   │   ├── OrderTracker.tsx
│   │   │   └── CallWaiterButton.tsx
│   │   │
│   │   ├── waiter/
│   │   │   ├── FloorPlan.tsx
│   │   │   ├── TableCard.tsx
│   │   │   ├── OrderList.tsx
│   │   │   ├── OrderDetail.tsx
│   │   │   └── NotificationBell.tsx
│   │   │
│   │   ├── kitchen/
│   │   │   ├── KDSBoard.tsx          ← Tableau Kanban
│   │   │   ├── OrderTicket.tsx
│   │   │   └── Timer.tsx
│   │   │
│   │   ├── cashier/
│   │   │   ├── PaymentForm.tsx
│   │   │   ├── ReceiptPreview.tsx
│   │   │   └── DayCloseReport.tsx
│   │   │
│   │   └── admin/
│   │       ├── StatsChart.tsx
│   │       ├── ProductForm.tsx
│   │       ├── TableManager.tsx
│   │       ├── UserForm.tsx
│   │       └── AuditLog.tsx
│   │
│   ├── lib/
│   │   ├── prisma.ts                 ← Client Prisma singleton
│   │   ├── socket.ts                 ← Config Socket.IO client
│   │   ├── auth.ts                   ← Helpers JWT / session
│   │   ├── permissions.ts            ← Matrice des permissions RBAC
│   │   ├── order-rules.ts            ← Règles métier commandes
│   │   ├── qrcode.ts                 ← Génération QR Codes
│   │   └── utils.ts                  ← Helpers divers
│   │
│   ├── hooks/
│   │   ├── useSocket.ts              ← Hook Socket.IO
│   │   ├── useAuth.ts
│   │   ├── useCart.ts
│   │   ├── useOrders.ts
│   │   └── useNotifications.ts
│   │
│   ├── stores/
│   │   ├── cart-store.ts             ← Zustand : panier client
│   │   ├── auth-store.ts             ← Zustand : authentification
│   │   ├── notification-store.ts
│   │   └── order-store.ts
│   │
│   ├── types/
│   │   ├── index.ts                  ← Types globaux
│   │   ├── order.ts
│   │   ├── product.ts
│   │   ├── user.ts
│   │   └── socket-events.ts
│   │
│   ├── server/
│   │   ├── socket-server.ts          ← Serveur Socket.IO (custom server)
│   │   ├── services/
│   │   │   ├── order.service.ts
│   │   │   ├── payment.service.ts
│   │   │   ├── product.service.ts
│   │   │   ├── table.service.ts
│   │   │   ├── user.service.ts
│   │   │   ├── audit.service.ts
│   │   │   └── backup.service.ts
│   │   └── middleware/
│   │       ├── auth.middleware.ts
│   │       └── permission.middleware.ts
│   │
│   └── config/
│       ├── navigation.ts             ← Liens sidebar par rôle
│       ├── order-statuses.ts
│       ├── payment-methods.ts
│       └── cancellation-reasons.ts
│
├── server.ts                         ← Custom server (Next + Socket.IO)
│
└── scripts/
    ├── generate-qrcodes.ts
    └── seed-demo.ts
```

---

## 4. Base de données — Schéma Prisma complet

Voir le fichier `prisma/schema.prisma` dans le projet. Résumé des 25+ tables :

### Tables principales

| Table | Description |
|-------|-------------|
| `Restaurant` | Config du restaurant (nom, logo, devise, taxes) |
| `Role` | Rôles (client, serveur, cuisinier, caissier, manager, admin) |
| `Permission` | Permissions granulaires |
| `RolePermission` | Liaison rôle ↔ permission |
| `User` | Comptes du personnel |
| `Table` | Tables physiques du restaurant |
| `Category` | Catégories du menu |
| `Product` | Plats et boissons |
| `ProductOption` | Options (taille, supplément) |
| `ProductImage` | Photos des plats |
| `Ingredient` | Ingrédients pour le stock |
| `ProductIngredient` | Liaison produit ↔ ingrédient |
| `StockMovement` | Entrées/sorties de stock |
| `Order` | Commandes |
| `OrderItem` | Lignes de commande |
| `OrderItemOption` | Options sélectionnées par ligne |
| `OrderStatusHistory` | Historique des transitions |
| `Payment` | Paiements |
| `PaymentMethod` | Moyens de paiement configurés |
| `Notification` | Notifications en temps réel |
| `Reservation` | Réservations |
| `Review` | Avis clients |
| `Coupon` | Codes promo |
| `Printer` | Imprimantes (cuisine, caisse) |
| `AuditLog` | Journal d'audit |
| `Setting` | Paramètres clé-valeur |

---

## 5. API REST — Endpoints complets

### Auth
| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/auth/login` | Connexion → JWT |
| POST | `/api/auth/logout` | Déconnexion |
| GET | `/api/auth/me` | Profil courant |

### Menu (public via QR)
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/menu?table=TOKEN` | Menu complet |
| GET | `/api/categories` | Catégories |
| GET | `/api/products` | Produits |
| GET | `/api/products/:id` | Détail produit |

### Commandes
| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/orders` | Créer |
| GET | `/api/orders` | Lister (filtres) |
| GET | `/api/orders/:id` | Détail |
| PATCH | `/api/orders/:id` | Modifier |
| PATCH | `/api/orders/:id/status` | Changer statut |
| POST | `/api/orders/:id/cancel` | Annuler (motif requis) |
| POST | `/api/orders/:id/items` | Ajouter plat |
| DELETE | `/api/orders/:id/items/:itemId` | Retirer plat |

### Paiements
| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/payments` | Encaisser |
| GET | `/api/payments` | Lister |
| POST | `/api/payments/:id/refund` | Rembourser |

### Admin
| Méthode | Route | Description |
|---------|-------|-------------|
| CRUD | `/api/admin/products` | Gestion produits |
| CRUD | `/api/admin/categories` | Gestion catégories |
| CRUD | `/api/admin/tables` | Gestion tables |
| CRUD | `/api/admin/users` | Gestion utilisateurs |
| GET | `/api/admin/stats` | Statistiques |
| GET | `/api/admin/audit` | Journal d'audit |
| POST | `/api/admin/backup` | Sauvegarde |
| POST | `/api/admin/restore` | Restauration |
| GET | `/api/qrcode/:tableId` | Générer QR Code |

---

## 6. Socket.IO — Événements temps réel

### Rooms (salles)
`kitchen` · `waiters` · `cashier` · `admin` · `table:{id}`

### Événements

| Événement | Émetteur | Destinataires | Données |
|-----------|----------|---------------|---------|
| `order:new` | Client/Serveur | kitchen, waiters, admin | Commande complète |
| `order:updated` | Serveur | table, kitchen, admin | Modifications |
| `order:status` | Tous | table, waiters, kitchen | Nouvel état |
| `item:ready` | Cuisine | waiters | { orderId, itemId } |
| `order:cancelled` | Serveur/Manager | table, kitchen, waiters | { orderId, reason } |
| `order:refused` | Cuisine | table, waiters | { orderId, reason } |
| `table:call` | Client | waiters | { tableId } |
| `bill:request` | Client | waiters, cashier | { tableId, orderId } |

---

## 7. Sécurité RBAC

### Matrice des permissions

| Permission | Client | Serveur | Cuisinier | Caissier | Manager | Admin |
|------------|:---:|:---:|:---:|:---:|:---:|:---:|
| Voir menu | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Créer commande | ✅ | ✅ | ❌ | ❌ | ✅ | ✅ |
| Modifier commande | ❌ | ✅ | ❌ | ❌ | ✅ | ✅ |
| Annuler (en_attente) | ✅ | ✅ | ❌ | ❌ | ✅ | ✅ |
| Annuler (en_préparation+) | ❌ | ⚠️ | ❌ | ❌ | ✅ | ✅ |
| Changer statut cuisine | ❌ | ❌ | ✅ | ❌ | ✅ | ✅ |
| Encaisser | ❌ | ✅ | ❌ | ✅ | ✅ | ✅ |
| Rembourser | ❌ | ❌ | ❌ | ⚠️ | ✅ | ✅ |
| CRUD produits | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| CRUD utilisateurs | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| Configuration système | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Sauvegardes | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

---

## 8. Cycle de vie des commandes (rappel)

```text
BROUILLON → EN_ATTENTE → CONFIRMÉE → EN_PRÉPARATION → PRÊTE → SERVIE → PAYÉE → TERMINÉE

           ↘ ANNULÉE (selon règles)       ↗ REFUSÉE (cuisine)      ↗ REMBOURSÉE
```

---

## 9. Installation et lancement

```bash
# 1. Cloner / copier le projet
cd tchopiresto

# 2. Installer les dépendances
npm install

# 3. Configurer l'environnement
cp .env.example .env.local
# Éditer .env.local si besoin

# 4. Créer la base de données
npx prisma migrate dev --name init
npx prisma db seed

# 5. Lancer en développement
npm run dev
# → http://localhost:3000

# 6. Lancer avec Electron (production)
npm run electron:dev
```

---

## 10. Commandes disponibles

| Commande | Description |
|----------|-------------|
| `npm run dev` | Lancer Next.js en développement |
| `npm run build` | Build production |
| `npm run start` | Lancer en production |
| `npm run electron:dev` | Lancer Electron + Next.js |
| `npm run electron:build` | Packager Electron (installeur) |
| `npm run db:migrate` | Exécuter les migrations Prisma |
| `npm run db:seed` | Remplir avec des données de test |
| `npm run db:studio` | Ouvrir Prisma Studio |
| `npm run lint` | Vérifier le code |

---

*TchopiResto — Commandez, on tchop ! 🇨🇲*
