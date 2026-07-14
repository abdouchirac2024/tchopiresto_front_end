# 🇨🇲 TchopiResto

**Commandez, on tchop !**

Système de gestion de restaurant 100 % local (LAN, sans Internet), pensé pour le Cameroun et l'Afrique.

## Stack

- **Next.js 15** (App Router) — Frontend + API Routes
- **Tailwind CSS** — Design system avec palette camerounaise
- **Prisma** + **SQLite** — Base de données locale
- **Socket.IO** — Temps réel entre les postes
- **Electron** — Application desktop

## Démarrage rapide

```bash
# Installer les dépendances
npm install

# Créer la base de données
npx prisma migrate dev --name init
npx prisma db seed

# Lancer en développement
npm run dev
# → http://localhost:3000
```

## Comptes de démo

| Utilisateur | Mot de passe | Rôle |
|-------------|-------------|------|
| admin | tchop2026 | Administrateur |
| jean | tchop2026 | Serveur |
| marie | tchop2026 | Cuisinier |
| paul | tchop2026 | Caissier |

## Espaces

| URL | Espace |
|-----|--------|
| `/` | Page d'accueil |
| `/table/1` | Client (après scan QR) |
| `/login` | Connexion personnel |
| `/waiter` | Serveur |
| `/kitchen` | Cuisine (KDS) |
| `/cashier` | Caisse |
| `/manager` | Gérant |
| `/admin` | Administration |

## Fonctionnement

1. Le PC du restaurant lance TchopiResto
2. Tous les appareils se connectent au même Wi-Fi
3. Les clients scannent le QR Code de leur table
4. Ils commandent depuis leur téléphone
5. La cuisine reçoit instantanément la commande
6. Le serveur sert et le caissier encaisse

**Aucune connexion Internet requise.**

---

*Fait avec ❤️ au Cameroun*
