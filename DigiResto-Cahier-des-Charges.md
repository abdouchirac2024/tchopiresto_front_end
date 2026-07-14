# DigiResto — Cahier des Charges

### Application locale de gestion et de commande en restaurant (sans Internet)

**Version :** 1.0
**Date :** Juillet 2026
**Statut :** Dossier de conception
**Stack cible :** Electron · Angular · Node.js / Express · SQLite · Socket.IO

---

## Sommaire

1. [Présentation du projet](#1-présentation-du-projet)
2. [Contexte et problématique](#2-contexte-et-problématique)
3. [Objectifs du projet](#3-objectifs-du-projet)
4. [Périmètre (scope)](#4-périmètre-scope)
5. [Acteurs et rôles](#5-acteurs-et-rôles)
6. [Besoins fonctionnels](#6-besoins-fonctionnels)
7. [Règles de gestion (business rules)](#7-règles-de-gestion-business-rules)
8. [Cycle de vie d'une commande](#8-cycle-de-vie-dune-commande)
9. [Besoins non fonctionnels](#9-besoins-non-fonctionnels)
10. [Architecture technique](#10-architecture-technique)
11. [Modèle de données](#11-modèle-de-données)
12. [API REST](#12-api-rest)
13. [Communication temps réel (Socket.IO)](#13-communication-temps-réel-socketio)
14. [Sécurité, rôles et permissions](#14-sécurité-rôles-et-permissions)
15. [QR Codes par table](#15-qr-codes-par-table)
16. [Paiements](#16-paiements)
17. [Impression des tickets](#17-impression-des-tickets)
18. [Mode hors ligne et synchronisation](#18-mode-hors-ligne-et-synchronisation)
19. [Interfaces utilisateur (maquettes)](#19-interfaces-utilisateur-maquettes)
20. [Contraintes](#20-contraintes)
21. [Planning de réalisation](#21-planning-de-réalisation)
22. [Stratégie de tests](#22-stratégie-de-tests)
23. [Déploiement et installation](#23-déploiement-et-installation)
24. [Maintenance et support](#24-maintenance-et-support)
25. [Estimation des coûts](#25-estimation-des-coûts)
26. [Évolutions futures](#26-évolutions-futures)
27. [Annexes](#27-annexes)

---

## 1. Présentation du projet

**DigiResto** est une application de gestion de restaurant fonctionnant **100 % en réseau local (LAN)**, sans dépendance à Internet. Elle couvre l'ensemble du parcours de service : le client s'assoit à une table, scanne un QR Code, consulte le menu, passe sa commande depuis son téléphone ; la cuisine reçoit instantanément la commande ; le serveur est notifié, sert les plats, puis encaisse.

Le poste du restaurant (PC ou mini-serveur) héberge l'application Electron qui embarque le backend (Node.js/Express), la base de données (SQLite) et le serveur temps réel (Socket.IO). Tous les autres appareils — téléphones des clients, tablettes des serveurs, écran de cuisine, poste caisse — se connectent à ce serveur local via le même point d'accès Wi-Fi.

**Nom de code :** DigiResto
**Type :** Application desktop + web local (multi-appareils sur LAN)
**Public visé :** Petits et moyens restaurants, brasseries, cafés, snacks, food-courts.

---

## 2. Contexte et problématique

### 2.1 Constat

De nombreux restaurants, notamment dans des zones où la connexion Internet est instable ou coûteuse, ne peuvent pas s'appuyer sur des solutions SaaS cloud qui cessent de fonctionner dès que la connexion tombe. Or, une panne de caisse en plein service est critique.

### 2.2 Problèmes identifiés

- Prise de commande manuelle source d'erreurs (plats oubliés, mauvaise table).
- Allers-retours inutiles des serveurs entre la salle et la cuisine.
- Temps d'attente client mal maîtrisé.
- Dépendance à Internet des solutions cloud existantes.
- Absence de traçabilité (qui a annulé quoi, quand, pourquoi).
- Difficulté à consolider le chiffre d'affaires et les statistiques.

### 2.3 Solution proposée

Une application **locale, autonome et temps réel** qui fonctionne intégralement sur le réseau Wi-Fi du restaurant, avec une synchronisation cloud **optionnelle** lorsque Internet est disponible (sauvegardes, rapports centralisés, multi-établissements).

---

## 3. Objectifs du projet

| # | Objectif | Indicateur de réussite |
|---|----------|------------------------|
| O1 | Permettre la commande à table sans intervention initiale du serveur | Le client commande seul via QR Code |
| O2 | Transmettre les commandes en temps réel à la cuisine | Latence < 1 s sur le LAN |
| O3 | Fonctionner sans Internet | Service complet en coupure totale |
| O4 | Réduire les erreurs de prise de commande | Baisse mesurée des annulations « erreur de saisie » |
| O5 | Assurer la traçabilité complète | Journal d'audit de toutes les actions sensibles |
| O6 | Faciliter la gestion administrative | Tableau de bord CA et statistiques |
| O7 | Déploiement simple | Installation en un clic, démarrage automatique |

---

## 4. Périmètre (scope)

### 4.1 Inclus (dans cette version)

- Menu numérique multi-catégories avec photos.
- Commande à table via QR Code (navigateur, sans installation d'app côté client).
- Espaces dédiés : Client, Serveur, Cuisine, Caisse, Manager, Administrateur.
- Gestion des tables et plan de salle.
- Cycle de vie complet des commandes avec règles d'annulation.
- Notifications temps réel entre les postes.
- Paiement sur place (espèces, Mobile Money, carte via TPE externe).
- Impression des tickets cuisine et caisse.
- Statistiques et chiffre d'affaires.
- Sauvegarde et restauration de la base SQLite.
- Journal d'audit.

### 4.2 Exclus (hors périmètre initial)

- Livraison à domicile et intégration coursiers.
- Paiement en ligne intégré / passerelle bancaire directe.
- Application mobile native (iOS/Android) — le client utilise son navigateur.
- Comptabilité analytique avancée / export vers logiciel comptable.
- Gestion RH (paie, plannings du personnel).

Ces éléments sont documentés en [section 26 — Évolutions futures](#26-évolutions-futures).

---

## 5. Acteurs et rôles

| Acteur | Description | Appareil type |
|--------|-------------|---------------|
| **Client** | Consulte le menu et commande depuis sa table | Son propre téléphone (navigateur) |
| **Serveur** | Reçoit, suit, sert et encaisse les commandes | Tablette |
| **Cuisinier** | Prépare les plats et met à jour leur statut | Écran cuisine (KDS) |
| **Caissier** | Encaisse, édite factures et reçus | Poste caisse |
| **Manager / Gérant** | Supervise, gère menus/stocks, annule en exception | Tablette ou PC |
| **Administrateur** | Configure le système, gère rôles et sauvegardes | PC serveur |

*Acteurs optionnels (versions ultérieures) : Livreur, Responsable de stock, Comptable.*

---

## 6. Besoins fonctionnels

Chaque besoin est identifié `RF-xx` (Requirement Fonctionnel) et priorisé selon **MoSCoW** : **M** (Must), **S** (Should), **C** (Could).

### 6.1 Module Client

| ID | Besoin | Priorité |
|----|--------|----------|
| RF-01 | Scanner le QR Code de la table pour accéder au menu de sa table | M |
| RF-02 | Consulter le menu par catégories, avec photos, prix et descriptions | M |
| RF-03 | Rechercher un plat par nom ou ingrédient | S |
| RF-04 | Filtrer (végétarien, sans porc, épicé, allergènes) | C |
| RF-05 | Ajouter des plats au panier, choisir la quantité et des options | M |
| RF-06 | Ajouter une note au plat (« sans oignons ») | S |
| RF-07 | Valider et envoyer la commande | M |
| RF-08 | Suivre l'état de sa commande en temps réel | M |
| RF-09 | Appeler le serveur | S |
| RF-10 | Demander l'addition | S |
| RF-11 | Annuler la commande selon les règles de gestion | M |
| RF-12 | Consulter l'historique de ses commandes de la session | C |
| RF-13 | Laisser une note / un avis après le repas | C |

### 6.2 Module Serveur

| ID | Besoin | Priorité |
|----|--------|----------|
| RF-20 | Voir la liste des tables et leur état (libre, occupée, à encaisser) | M |
| RF-21 | Recevoir en temps réel les nouvelles commandes | M |
| RF-22 | Confirmer / envoyer une commande en cuisine | M |
| RF-23 | Modifier une commande (ajouter, retirer, changer les quantités) selon règles | M |
| RF-24 | Changer une commande de table | S |
| RF-25 | Recevoir la notification « plat prêt » | M |
| RF-26 | Marquer un plat comme « servi » | M |
| RF-27 | Répondre à un appel de table / demande d'addition | S |
| RF-28 | Encaisser et clôturer une commande | M |
| RF-29 | Demander une annulation exceptionnelle (validation manager) | S |

### 6.3 Module Cuisine (KDS — Kitchen Display System)

| ID | Besoin | Priorité |
|----|--------|----------|
| RF-40 | Afficher les commandes entrantes en file d'attente | M |
| RF-41 | Accepter ou refuser une commande (rupture de stock) | M |
| RF-42 | Marquer « en préparation » puis « prête » | M |
| RF-43 | Prioriser les commandes (temps d'attente, urgence) | S |
| RF-44 | Afficher le temps écoulé par commande | S |
| RF-45 | Signaler un problème sur un plat | C |
| RF-46 | Impression automatique du bon cuisine | S |

### 6.4 Module Caisse

| ID | Besoin | Priorité |
|----|--------|----------|
| RF-60 | Voir les commandes à encaisser | M |
| RF-61 | Encaisser (espèces, Mobile Money, carte) | M |
| RF-62 | Générer et imprimer la facture / le reçu | M |
| RF-63 | Gérer les paiements partiels et le partage d'addition | C |
| RF-64 | Effectuer un remboursement (validation manager) | S |
| RF-65 | Clôturer la journée (rapport Z) | M |

### 6.5 Module Manager

| ID | Besoin | Priorité |
|----|--------|----------|
| RF-80 | Gérer les menus, catégories et disponibilités | M |
| RF-81 | Gérer les prix et promotions | M |
| RF-82 | Gérer les tables et le plan de salle | M |
| RF-83 | Gérer les utilisateurs (serveurs, cuisiniers, caissiers) | M |
| RF-84 | Gérer les stocks / ingrédients | S |
| RF-85 | Annuler n'importe quelle commande | M |
| RF-86 | Consulter statistiques et rapports | M |
| RF-87 | Consulter le journal d'audit | S |

### 6.6 Module Administrateur

| ID | Besoin | Priorité |
|----|--------|----------|
| RF-100 | Gérer les rôles et permissions | M |
| RF-101 | Configurer le restaurant (nom, logo, devise, taxes) | M |
| RF-102 | Configurer les imprimantes | S |
| RF-103 | Configurer les moyens de paiement | M |
| RF-104 | Sauvegarder et restaurer la base SQLite | M |
| RF-105 | Configurer la synchronisation cloud optionnelle | C |

---

## 7. Règles de gestion (business rules)

Les règles `RG-xx` encadrent le comportement du système, en particulier l'annulation.

- **RG-01** — Une commande possède toujours un état parmi : `brouillon`, `en_attente`, `confirmée`, `en_préparation`, `prête`, `servie`, `payée`, `terminée`, `annulée`, `refusée`, `remboursée`.
- **RG-02** — Le client ne peut annuler qu'aux états `brouillon` et `en_attente`.
- **RG-03** — Le serveur peut annuler aux états `en_attente` et `confirmée`. À `en_préparation`, il ne peut que **demander** une annulation, soumise au manager.
- **RG-04** — Dès l'état `prête` ou au-delà, seul le manager (ou l'admin) peut annuler, en annulation exceptionnelle.
- **RG-05** — Après `payée`, aucune annulation : on procède à un **remboursement** ou un **avoir**, avec validation manager.
- **RG-06** — Toute annulation impose un **motif obligatoire** (liste ou champ libre).
- **RG-07** — Toute annulation, modification de prix ou remboursement est enregistré dans le **journal d'audit** avec : date/heure, utilisateur, action, motif, état de la commande au moment de l'action.
- **RG-08** — La cuisine peut refuser une commande uniquement pour rupture de stock ; le serveur et le client en sont notifiés en temps réel.
- **RG-09** — Un plat marqué indisponible n'apparaît plus dans le menu client.
- **RG-10** — Les prix affichés au client sont ceux enregistrés au moment de la validation de la commande (verrouillage du prix).

### Matrice « Qui peut annuler ? »

| Acteur | Brouillon | En attente | Confirmée | En préparation | Prête | Servie | Payée |
|--------|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Client | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Serveur | ❌ | ✅ | ✅ | ⚠️ (demande) | ❌ | ❌ | ❌ |
| Cuisine | ❌ | ❌ | Refuser | ❌ | ❌ | ❌ | ❌ |
| Manager | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ (remb.) |
| Administrateur | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

### Motifs d'annulation prédéfinis

Client a changé d'avis · Mauvaise table · Erreur du serveur · Plat indisponible · Rupture de stock · Erreur de saisie · Temps d'attente trop long · Doublon de commande · Paiement refusé · Annulation par le gérant · Autre (commentaire obligatoire).

---

## 8. Cycle de vie d'une commande

```text
Brouillon ──► En attente ──► Confirmée ──► En préparation ──► Prête ──► Servie ──► Payée ──► Terminée
    │             │             │               │
    └─ annuler    └─ annuler    └─ annuler       └─ demande d'annulation (manager)

États spéciaux : Annulée · Refusée · Remboursée
```

**Parcours nominal complet :**

```text
Client arrive ► s'assoit ► scanne le QR Code ► choisit les plats ► ajoute au panier
► valide ► Serveur reçoit ► Cuisine reçoit ► préparation ► plat prêt
► Serveur sert ► Paiement ► Commande terminée
```

---

## 9. Besoins non fonctionnels

| ID | Catégorie | Exigence |
|----|-----------|----------|
| RNF-01 | Performance | Transmission d'une commande en temps réel < 1 s sur le LAN |
| RNF-02 | Disponibilité | Fonctionnement complet sans Internet |
| RNF-03 | Fiabilité | Aucune perte de commande en cas de reconnexion réseau d'un appareil |
| RNF-04 | Scalabilité | Support d'au moins 30 tables et 50 appareils connectés simultanément |
| RNF-05 | Sécurité | Authentification par rôle, mots de passe hachés, permissions strictes |
| RNF-06 | Ergonomie | Interfaces tactiles optimisées tablette ; client utilisable sans notice |
| RNF-07 | Portabilité | Serveur installable sur Windows, Linux et macOS |
| RNF-08 | Maintenabilité | Code modulaire, séparation front/back, base sauvegardable en un fichier |
| RNF-09 | Internationalisation | Multi-langue (FR/EN) et devise configurable |
| RNF-10 | Traçabilité | Journal d'audit horodaté et inaltérable |
| RNF-11 | Résilience | Reprise automatique du serveur au démarrage du PC |
| RNF-12 | Compatibilité | Client fonctionnel sur navigateurs mobiles récents (Chrome, Safari) |

---

## 10. Architecture technique

### 10.1 Vue d'ensemble

```text
                          Application Electron (PC du restaurant)
        ┌───────────────────────────────────────────────────────────┐
        │  Angular (UI embarquée)   Node.js + Express (API REST)     │
        │                            SQLite (restaurant.db)          │
        │                            Socket.IO (temps réel)          │
        └───────────────────────────────────────────────────────────┘
                                     │  (Wi-Fi local, ex. 192.168.1.100)
        ┌──────────────────┬─────────┴──────────┬──────────────────┐
        ▼                  ▼                     ▼                  ▼
  Client (Téléphone)  Serveur (Tablette)  Cuisine (Écran KDS)  Caisse (Poste)
```

L'application Electron démarre automatiquement le serveur Express, ouvre la base SQLite et lance Socket.IO. Le PC obtient une IP locale ; les appareils du même Wi-Fi accèdent à l'application via cette IP ou en scannant un QR Code.

### 10.2 Stack technique

| Couche | Technologie | Rôle |
|--------|-------------|------|
| Desktop | **Electron** | Conteneur applicatif, démarrage en un clic |
| Frontend | **Angular 20+** | Interfaces Client, Serveur, Cuisine, Caisse, Admin |
| État UI | Signals / RxJS | Gestion d'état réactive côté Angular |
| Backend | **Node.js + Express** | API REST |
| Temps réel | **Socket.IO** | Notifications instantanées entre postes |
| Base de données | **SQLite** | Stockage local, un seul fichier |
| ORM (optionnel) | **Prisma** ou **Drizzle** | Accès typé à la base |
| Style | Tailwind CSS (ou Angular Material) | Design tactile moderne |
| Auth | JWT + bcrypt | Sessions et hachage des mots de passe |

### 10.3 Structure des dossiers

```text
restaurant-system/
│
├── electron/
│   ├── main.js            # Point d'entrée Electron, lance le backend
│   ├── preload.js
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── controllers/   # Logique des routes
│   │   ├── routes/        # Définition des endpoints REST
│   │   ├── middleware/    # Auth, permissions, validation
│   │   ├── services/      # Logique métier (commandes, paiements)
│   │   ├── sockets/       # Événements Socket.IO
│   │   ├── database/      # Connexion, migrations, seeders
│   │   └── server.js
│   ├── prisma/            # (ou drizzle/) schéma de données
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── pages/         # client, serveur, cuisine, caisse, admin
│   │   ├── shared/        # composants réutilisables
│   │   └── services/      # appels API + sockets
│   └── package.json
│
└── database/
    └── restaurant.db
```

---

## 11. Modèle de données

### 11.1 Liste des tables

Base SQLite, ~25 tables principales :

`users`, `roles`, `permissions`, `role_permissions`, `restaurants`, `settings`, `tables`, `categories`, `products`, `product_options`, `product_images`, `menus`, `orders`, `order_items`, `order_item_options`, `order_status_history`, `payments`, `payment_methods`, `notifications`, `reservations`, `reviews`, `coupons`, `ingredients`, `product_ingredients`, `stock_movements`, `printers`, `audit_logs`.

### 11.2 Description des tables clés

**users** — comptes du personnel.

| Champ | Type | Description |
|-------|------|-------------|
| id | INTEGER PK | Identifiant |
| name | TEXT | Nom complet |
| username | TEXT UNIQUE | Identifiant de connexion |
| password_hash | TEXT | Mot de passe haché (bcrypt) |
| role_id | INTEGER FK | Rôle attribué |
| is_active | BOOLEAN | Compte actif |
| created_at | DATETIME | Date de création |

**tables** — tables physiques du restaurant.

| Champ | Type | Description |
|-------|------|-------------|
| id | INTEGER PK | Identifiant |
| number | INTEGER | Numéro de table |
| label | TEXT | Nom (« Terrasse 3 ») |
| seats | INTEGER | Nombre de places |
| qr_token | TEXT UNIQUE | Jeton d'accès QR |
| status | TEXT | libre / occupée / à_encaisser |

**products** — plats et boissons.

| Champ | Type | Description |
|-------|------|-------------|
| id | INTEGER PK | Identifiant |
| category_id | INTEGER FK | Catégorie |
| name | TEXT | Nom du plat |
| description | TEXT | Description |
| price | DECIMAL | Prix unitaire |
| image | TEXT | Chemin de la photo |
| is_available | BOOLEAN | Disponible au menu |
| tags | TEXT | végétarien, épicé, etc. |

**orders** — commandes.

| Champ | Type | Description |
|-------|------|-------------|
| id | INTEGER PK | Identifiant |
| table_id | INTEGER FK | Table concernée |
| waiter_id | INTEGER FK NULL | Serveur assigné |
| status | TEXT | État courant (voir RG-01) |
| total | DECIMAL | Montant total |
| created_at | DATETIME | Création |
| updated_at | DATETIME | Dernière mise à jour |

**order_items** — lignes de commande.

| Champ | Type | Description |
|-------|------|-------------|
| id | INTEGER PK | Identifiant |
| order_id | INTEGER FK | Commande parente |
| product_id | INTEGER FK | Produit commandé |
| quantity | INTEGER | Quantité |
| unit_price | DECIMAL | Prix verrouillé (RG-10) |
| note | TEXT | Note client |
| status | TEXT | en_préparation / prêt / servi |

**order_status_history** — historique des transitions (traçabilité).

| Champ | Type | Description |
|-------|------|-------------|
| id | INTEGER PK | Identifiant |
| order_id | INTEGER FK | Commande |
| from_status | TEXT | État précédent |
| to_status | TEXT | Nouvel état |
| changed_by | INTEGER FK | Utilisateur |
| reason | TEXT | Motif si annulation |
| created_at | DATETIME | Horodatage |

**payments** — encaissements.

| Champ | Type | Description |
|-------|------|-------------|
| id | INTEGER PK | Identifiant |
| order_id | INTEGER FK | Commande payée |
| method | TEXT | espèces / momo / carte |
| amount | DECIMAL | Montant |
| status | TEXT | payé / remboursé |
| cashier_id | INTEGER FK | Caissier |
| created_at | DATETIME | Horodatage |

**audit_logs** — journal d'audit (RNF-10).

| Champ | Type | Description |
|-------|------|-------------|
| id | INTEGER PK | Identifiant |
| user_id | INTEGER FK | Auteur de l'action |
| action | TEXT | Type d'action |
| entity | TEXT | Entité concernée |
| entity_id | INTEGER | Identifiant de l'entité |
| details | TEXT (JSON) | Détails |
| created_at | DATETIME | Horodatage |

### 11.3 Relations principales

```text
roles 1───N users
users 1───N orders (waiter)
tables 1───N orders
orders 1───N order_items
products 1───N order_items
categories 1───N products
orders 1───N payments
orders 1───N order_status_history
products N───N ingredients (via product_ingredients)
```

---

## 12. API REST

Convention : préfixe `/api`, format JSON, authentification par JWT dans l'en-tête `Authorization: Bearer <token>`.

### 12.1 Authentification

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/auth/login` | Connexion (retourne un JWT) |
| POST | `/api/auth/logout` | Déconnexion |
| GET | `/api/auth/me` | Profil de l'utilisateur courant |

### 12.2 Menu (accès client, public via QR)

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/menu` | Menu complet (catégories + produits disponibles) |
| GET | `/api/categories` | Liste des catégories |
| GET | `/api/products` | Liste des produits |
| GET | `/api/products/:id` | Détail d'un produit |

### 12.3 Commandes

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/orders` | Créer une commande |
| GET | `/api/orders` | Lister les commandes (filtres : table, statut) |
| GET | `/api/orders/:id` | Détail d'une commande |
| PATCH | `/api/orders/:id` | Modifier une commande |
| PATCH | `/api/orders/:id/status` | Changer le statut |
| POST | `/api/orders/:id/cancel` | Annuler (motif requis) |
| POST | `/api/orders/:id/items` | Ajouter un plat |
| DELETE | `/api/orders/:id/items/:itemId` | Retirer un plat |

### 12.4 Paiements

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/payments` | Encaisser une commande |
| POST | `/api/payments/:id/refund` | Rembourser (validation manager) |
| GET | `/api/payments` | Liste des paiements |

### 12.5 Administration

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET/POST/PUT/DELETE | `/api/admin/products` | CRUD produits |
| GET/POST/PUT/DELETE | `/api/admin/categories` | CRUD catégories |
| GET/POST/PUT/DELETE | `/api/admin/tables` | CRUD tables (+ QR) |
| GET/POST/PUT/DELETE | `/api/admin/users` | CRUD utilisateurs |
| GET | `/api/admin/stats` | Statistiques et CA |
| GET | `/api/admin/audit` | Journal d'audit |
| POST | `/api/admin/backup` | Sauvegarde SQLite |
| POST | `/api/admin/restore` | Restauration SQLite |

---

## 13. Communication temps réel (Socket.IO)

Salles (rooms) : `kitchen`, `waiters`, `cashier`, `admin`, et `table:<id>` pour chaque client.

### 13.1 Événements émis par le serveur

| Événement | Destinataires | Description |
|-----------|---------------|-------------|
| `order:new` | kitchen, waiters | Nouvelle commande validée |
| `order:updated` | table, waiters, kitchen | Commande modifiée |
| `order:status` | table, waiters | Changement d'état |
| `item:ready` | waiters | Un plat est prêt |
| `order:cancelled` | table, kitchen, waiters | Commande annulée |
| `order:refused` | table, waiters | Cuisine a refusé (rupture) |
| `table:call` | waiters | Le client appelle le serveur |
| `bill:request` | waiters, cashier | Demande d'addition |

### 13.2 Flux illustré

```text
Client valide ─► Socket.IO ─┬─► Cuisine reçoit "order:new"
                            ├─► Serveur reçoit "order:new"
                            └─► Admin voit la commande en direct

Cuisine marque "prête" ─► Socket.IO ─► Serveur reçoit "item:ready"
                                       "Commande Table 5 prête"
```

### 13.3 Fiabilité

- **Accusés de réception** (`ack`) pour garantir la prise en compte.
- **Reconnexion automatique** : à la reconnexion d'un appareil, il resynchronise l'état via l'API REST (source de vérité).
- La base SQLite reste la référence : Socket.IO ne fait que **notifier**, jamais stocker.

---

## 14. Sécurité, rôles et permissions

### 14.1 Modèle RBAC

Les permissions sont attribuées aux rôles, jamais directement aux utilisateurs.

| Rôle | Permissions principales |
|------|-------------------------|
| Client | Voir menu, créer/annuler sa commande (selon RG), appeler serveur |
| Serveur | Gérer commandes des tables, encaisser, demander annulation |
| Cuisinier | Voir/accepter/refuser commandes, changer statut plats |
| Caissier | Encaisser, facturer, rembourser (avec validation) |
| Manager | Tout serveur/caissier + CRUD menus/tables/users, annulations, stats |
| Administrateur | Toutes permissions + configuration système et sauvegardes |

### 14.2 Mesures de sécurité

- Mots de passe hachés avec **bcrypt**.
- Jetons **JWT** avec expiration ; renouvellement à la connexion.
- Middleware de vérification des permissions sur chaque endpoint sensible.
- Le client (téléphone) accède au menu via un **jeton de table** (`qr_token`), sans compte.
- Journal d'audit pour toute action critique (annulation, remboursement, changement de prix).
- Validation stricte des entrées (schémas de validation côté API).

---

## 15. QR Codes par table

Chaque table possède un QR Code unique pointant vers son URL locale :

```text
Table 1 ► http://192.168.1.100/table/1
Table 2 ► http://192.168.1.100/table/2
Table 3 ► http://192.168.1.100/table/3
```

**QR Code dynamique :** l'application Electron détecte automatiquement l'IP locale du PC au démarrage. Si l'IP change (ex. `192.168.0.15`), les QR Codes sont **régénérés automatiquement** — le restaurateur n'a rien à configurer. Le `qr_token` de la table sert de sécurité pour éviter qu'un client accède à une autre table par manipulation d'URL.

---

## 16. Paiements

Moyens supportés (sur place) :

- **Espèces** — saisie du montant reçu, calcul du rendu.
- **Mobile Money** — MTN MoMo, Orange Money (confirmation manuelle du caissier).
- **Carte bancaire** — via TPE externe, la caisse enregistre le paiement après validation.

Fonctions : paiement total, **paiement partiel**, **partage d'addition**, **remboursement** (validation manager), génération de reçu et **clôture journalière (rapport Z)** consolidant le chiffre d'affaires par moyen de paiement.

---

## 17. Impression des tickets

- **Bon cuisine** : imprimé automatiquement à la validation d'une commande (plats, table, notes, heure).
- **Ticket caisse / reçu client** : imprimé à l'encaissement (détail, TVA/taxes, moyen de paiement).
- Support imprimantes thermiques (ESC/POS) via le backend Node.js.
- Configuration des imprimantes par l'administrateur (imprimante cuisine vs caisse).

---

## 18. Mode hors ligne et synchronisation

### 18.1 Mode local (par défaut)

Tout fonctionne sur le réseau du restaurant, **sans Internet**. La base SQLite est la source unique de vérité. Aucune donnée n'est perdue en cas de coupure Internet — il n'y a d'ailleurs aucune dépendance à Internet.

### 18.2 Mode cloud (optionnel)

Lorsqu'une connexion Internet est disponible, DigiResto peut synchroniser vers un serveur distant pour :

- **Sauvegardes** hors site.
- **Rapports centralisés** (CA consolidé).
- **Gestion multi-établissements**.

La synchronisation se fait par lots (batch), avec résolution de conflits **last-write-wins** horodatée, et n'interrompt jamais le service local.

### 18.3 Sauvegarde / restauration

- Sauvegarde = copie du fichier `restaurant.db` (un seul fichier).
- Sauvegardes automatiques planifiées (ex. à la clôture journalière).
- Restauration en un clic depuis l'espace administrateur.

---

## 19. Interfaces utilisateur (maquettes)

Descriptif des écrans à concevoir (wireframes à produire en phase de design) :

**Espace Client (téléphone)**
Page menu par catégories (photos, prix) · Fiche plat avec options · Panier · Suivi de commande (barre d'états) · Boutons « Appeler le serveur » / « Demander l'addition ».

**Espace Serveur (tablette)**
Plan de salle avec état des tables (couleurs) · File des commandes entrantes · Détail commande avec actions (confirmer, modifier, servir, encaisser) · Notifications « plat prêt ».

**Écran Cuisine (KDS)**
Colonnes par état (À faire / En préparation / Prêt) · Cartes de commande avec minuteur · Boutons accepter/refuser/prêt.

**Poste Caisse**
Liste des commandes à encaisser · Écran de paiement (moyens, rendu, partage) · Impression · Clôture Z.

**Espace Admin/Manager**
Tableau de bord (CA du jour, nb commandes, top plats) · CRUD menus/catégories/tables/users · Statistiques (graphiques) · Journal d'audit · Sauvegarde/restauration.

**Charte graphique**
Design tactile épuré, contrastes élevés (lisible en salle et en cuisine), boutons larges, couleurs d'état cohérentes (vert = prêt/servi, orange = en cours, rouge = annulé), logo et devise configurables.

---

## 20. Contraintes

| Type | Contrainte |
|------|-----------|
| Technique | Doit fonctionner sans Internet, sur LAN Wi-Fi |
| Technique | Serveur mono-poste (le PC du restaurant) |
| Matériel | Nécessite un point d'accès Wi-Fi et un PC serveur |
| Performance | Fluide jusqu'à ~30 tables / 50 appareils |
| Sécurité | Isolation des tables via jeton QR |
| Légal | Conformité facturation/TVA selon la réglementation locale |
| Budget/Délai | À cadrer selon les phases (section 21) |

---

## 21. Planning de réalisation

Découpage indicatif en phases (à ajuster selon l'équipe) :

| Phase | Contenu | Durée estimée |
|-------|---------|---------------|
| P0 — Cadrage | Validation du cahier des charges, maquettes | 1 semaine |
| P1 — Socle technique | Electron + Express + SQLite + Angular + Socket.IO opérationnels | 2 semaines |
| P2 — Menu & Client | Menu, panier, commande, QR Codes | 2 semaines |
| P3 — Serveur & Cuisine | Temps réel, cycle de vie, KDS | 2–3 semaines |
| P4 — Caisse & Paiements | Encaissement, impression, clôture Z | 2 semaines |
| P5 — Admin & Stats | CRUD, statistiques, audit, sauvegardes | 2 semaines |
| P6 — Tests & Recette | Tests, corrections, recette client | 2 semaines |
| P7 — Déploiement | Installation, formation, mise en production | 1 semaine |

**Total indicatif : ~13 à 15 semaines** pour une V1 complète (une personne à temps plein ; réductible en équipe).

---

## 22. Stratégie de tests

| Niveau | Objet | Outils suggérés |
|--------|-------|-----------------|
| Unitaires | Services métier (commandes, paiements, règles) | Jest / Vitest |
| Intégration | Endpoints API + base SQLite | Supertest |
| Temps réel | Événements Socket.IO | socket.io-client (tests) |
| E2E | Parcours complet client→cuisine→caisse | Playwright / Cypress |
| Recette | Scénarios métier avec le restaurateur | Cahier de recette |
| Charge | 50 appareils simultanés | Artillery / k6 |

**Scénarios critiques à couvrir :** annulation à chaque état (RG-02 à RG-05), refus cuisine (RG-08), reconnexion réseau sans perte de commande (RNF-03), verrouillage du prix (RG-10), clôture Z cohérente.

---

## 23. Déploiement et installation

1. Le restaurateur installe le **package Electron** (`.exe`, `.AppImage` ou `.dmg`) sur le PC serveur.
2. Au premier lancement, l'application crée la base `restaurant.db` et lance un assistant de configuration (nom, logo, devise, tables, comptes).
3. Electron démarre automatiquement Express, SQLite et Socket.IO ; le PC affiche son IP locale.
4. Les tablettes/écrans se connectent au Wi-Fi et ouvrent l'application via l'IP.
5. Les QR Codes des tables sont générés et imprimés.
6. Démarrage automatique au lancement du PC (option).

**Avantages Electron :** installation multi-OS, aucune dépendance Internet, données locales, mises à jour contrôlées par le restaurant, démarrage en un clic.

---

## 24. Maintenance et support

- **Correctifs** : mises à jour packagées distribuées au restaurant.
- **Sauvegardes** : automatiques + export manuel du fichier `restaurant.db`.
- **Journalisation** : logs applicatifs pour le diagnostic.
- **Support** : documentation utilisateur (client, serveur, cuisine, admin) + procédure de restauration.
- **Supervision** : tableau d'état système côté admin (serveur actif, appareils connectés).

---

## 25. Estimation des coûts

Estimation indicative (à ajuster selon le contexte, le tarif journalier et l'équipe). Elle distingue le **développement** (one-shot) et le **matériel** (à la charge du restaurant).

**Développement (V1)**

| Poste | Charge estimée |
|-------|----------------|
| Cadrage + maquettes | ~1 semaine |
| Développement complet (P1→P5) | ~10 semaines |
| Tests + recette | ~2 semaines |
| Déploiement + formation | ~1 semaine |

Le coût monétaire dépend du taux journalier retenu : `coût ≈ nombre de jours × taux journalier`. À définir ensemble.

**Matériel type (côté restaurant)**

| Élément | Indication |
|---------|-----------|
| PC serveur (ou mini-PC) | 1 unité |
| Point d'accès / routeur Wi-Fi | 1 unité |
| Tablettes serveurs | selon nb de serveurs |
| Écran cuisine | 1 unité |
| Imprimantes thermiques | cuisine + caisse |

**Coûts récurrents** : quasi nuls en mode local (pas d'abonnement cloud). Éventuel forfait maintenance/support annuel optionnel.

---

## 26. Évolutions futures

- **Livraison** : rôle Livreur, suivi de courses, adresses clients.
- **Paiement en ligne** intégré (passerelle bancaire, Mobile Money API).
- **Application mobile native** (client et/ou serveur).
- **Gestion de stock avancée** : décrément automatique des ingrédients par plat, alertes de rupture, approvisionnements.
- **Fidélité** : cartes, points, promotions personnalisées.
- **Réservations** en ligne.
- **Multi-établissements** avec console cloud centralisée.
- **Rôles additionnels** : Responsable de stock, Comptable (lecture seule des rapports).
- **BI / rapports avancés** : marges, plats les plus rentables, heures de pointe.

---

## 27. Annexes

### 27.1 Glossaire

| Terme | Définition |
|-------|-----------|
| KDS | Kitchen Display System (écran de cuisine) |
| LAN | Réseau local (Local Area Network) |
| RBAC | Contrôle d'accès basé sur les rôles |
| Rapport Z | Rapport de clôture journalière de caisse |
| ESC/POS | Protocole d'impression des imprimantes thermiques |
| JWT | Jeton d'authentification (JSON Web Token) |

### 27.2 Récapitulatif de la stack

**Electron + Angular 20+ + Node.js/Express + SQLite + Socket.IO** — architecture locale, moderne, performante, sans dépendance Internet, simple à déployer et à maintenir.

---

*Fin du cahier des charges — DigiResto v1.0*
