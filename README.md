<div align="center">

<img src="https://img.shields.io/badge/DEKRA-Contrôle_Technique-006B3F?style=for-the-badge&logoColor=white" alt="DEKRA"/>

# DEKRA Contrôle Technique — El Jadida 🏢

**Application web complète de gestion des réservations de contrôle technique automobile**

[![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![MySQL](https://img.shields.io/badge/MySQL_8-00758F?style=for-the-badge&logo=mysql&logoColor=white)](https://mysql.com)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://docker.com)
[![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://prisma.io)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)

[![GitHub](https://img.shields.io/badge/GitHub-TAWFIQ--0024-181717?style=for-the-badge&logo=github)](https://github.com/TAWFIQ-0024/dekra)
[![PFE](https://img.shields.io/badge/PFE-2026-f59e0b?style=for-the-badge)](https://github.com/TAWFIQ-0024/dekra)

</div>

---

## 📌 À propos

Le Centre **DEKRA El Jadida** gérait ses réservations de contrôle technique manuellement (téléphone, registres papier). Ce projet digitalise et automatise l'ensemble du processus avec **3 espaces distincts** selon le rôle de l'utilisateur.

---

## 👥 3 Rôles — 3 Espaces

| 👤 Client | 🔧 Technicien | 👑 Admin |
|-----------|---------------|----------|
| Inscription en 2 étapes | Planning des inspections | Statistiques temps réel |
| Enregistrer son véhicule | Infos client + véhicule complètes | Gestion des comptes |
| Réserver un créneau RDV | Saisir le résultat du contrôle | Export rapport PDF |
| Annuler une réservation | Auto-annulation après 45 min | Assistant IA (Darija + Français) |
| — | — | Suivi contre-visites |

---

## ⚡ Lancement rapide — Docker

```bash
# 1. Cloner le projet
git clone https://github.com/TAWFIQ-0024/dekra.git
cd dekra

# 2. Lancer tous les services
docker-compose up --build

# 3. Accéder à l'application
```

| Service | URL | Description |
|---------|-----|-------------|
| 🌐 Frontend | http://localhost:3000 | Interface React |
| 🔌 API | http://localhost:5001/api | Backend Node.js |
| 🗄️ DB Studio | http://localhost:5555 | Admin base de données |

### Comptes de démonstration

| Rôle | Email | Mot de passe |
|------|-------|-------------|
| 👑 Admin | admin@dekra.ma | admin123 |
| 🔧 Technicien | tech@dekra.ma | Tech@1234 |
| 👤 Client | S'inscrire via `/register` | — |

---

## 🛠️ Lancement Manuel (sans Docker)

### Prérequis
- Node.js ≥ 18
- MySQL 8 (WAMP / XAMPP / local)

### 1. Base de données

```sql
CREATE DATABASE controle_technique CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'dekra_user'@'localhost' IDENTIFIED BY 'DekraUserSecure2026';
GRANT ALL PRIVILEGES ON controle_technique.* TO 'dekra_user'@'localhost';
FLUSH PRIVILEGES;
```

### 2. Backend

```bash
cd backend
npm install

# Configurer .env
cp .env .env.local
# Changer DATABASE_URL → localhost:3306

npx prisma@5 migrate deploy
npx prisma@5 generate
npx prisma@5 db seed
npm run dev
# → http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
echo 'VITE_API_URL=http://localhost:5000/api' > .env.local
npm run dev
# → http://localhost:5173
```

---

## 🏗️ Architecture technique

```
┌─────────────────────────────────────────────────────┐
│              FRONTEND — React 18 + Vite             │
│         TailwindCSS • React Router • Axios          │
│                   Port 3000 (Nginx)                 │
└────────────────────┬────────────────────────────────┘
                     │ REST API + JWT
┌────────────────────▼────────────────────────────────┐
│           BACKEND — Node.js + Express               │
│          Prisma ORM • bcrypt • nodemailer           │
│                     Port 5001                       │
└────────────────────┬────────────────────────────────┘
                     │ Prisma Client
┌────────────────────▼────────────────────────────────┐
│              DATABASE — MySQL 8                     │
│                     Port 3307                       │
└─────────────────────────────────────────────────────┘
```

### Docker Compose — 5 services

| Service | Image | Port | Rôle |
|---------|-------|------|------|
| `db` | mysql:8 | 3307 | Base de données |
| `backend` | node:20-alpine | 5001 | API REST |
| `frontend` | nginx:alpine | 3000 | Interface React |
| `migrate` | node:20-alpine | — | Migrations auto |
| `prisma-studio` | node:20-alpine | 5555 | Admin BDD |

---

## 📊 Schéma base de données

```
User ──────────── Vehicule ──────────── Reservation ──────────── Controle
(CLIENT/TECH/     (marque, modele,      (dateRdv, heureRdv,      (resultat,
 ADMIN)            immatriculation,      statut, notes)            observations,
                   annee)                                          kilometrage)
```

**Statuts réservation :**
```
EN_ATTENTE → CONFIRMEE → EN_COURS → TERMINEE
                                  ↘ ANNULEE (manuelle ou auto après 45 min)
```

**Résultats contrôle :**
```
FAVORABLE  |  CONTRE_VISITE  |  DEFAVORABLE
```

---

## 🔗 API Routes

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| POST | `/api/auth/register` | Inscription client | Public |
| POST | `/api/auth/login` | Connexion | Public |
| GET | `/api/vehicules` | Mes véhicules | CLIENT |
| POST | `/api/vehicules` | Ajouter véhicule | CLIENT |
| GET | `/api/reservations` | Mes réservations | CLIENT |
| POST | `/api/reservations` | Créer réservation | CLIENT |
| GET | `/api/reservations/today` | Planning du jour | TECHNICIEN |
| POST | `/api/controles` | Saisir résultat | TECHNICIEN |
| GET | `/api/admin/stats` | Statistiques | ADMIN |
| GET | `/api/admin/users` | Utilisateurs | ADMIN |
| POST | `/api/ai/chat` | Assistant IA | AUTH |

---

## 🔒 Sécurité

- **JWT** — Tokens signés (expiration 7 jours)
- **bcrypt** — Hash mots de passe (saltRounds: 10)
- **Middleware** — Vérification rôle sur chaque route protégée
- **CORS** — Origines autorisées uniquement
- **Prisma** — Protection injections SQL automatique

---

## ✨ Fonctionnalités clés

- ⏰ **Auto-annulation** — RDV non honoré → annulé après 45 minutes
- 📧 **Email confirmation** — envoyé au client après réservation (nodemailer)
- 📄 **Export PDF** — rapport d'activité complet en 1 clic
- 🤖 **Assistant IA** — répond en Darija + Français avec données réelles
- ⚠️ **Suivi contre-visites** — tableau de bord dédié avec alertes
- 🔔 **Alertes CT** — véhicules dont le contrôle expire dans < 30 jours
- 📊 **Analytiques** — graphiques mensuels + top véhicules
- 🌙 **Dark mode** — toggle light/dark natif

---

## 🐳 Commandes Docker utiles

```bash
# Lancer
docker-compose up --build

# Arrêter (garde les données)
docker-compose down

# Reset complet
docker-compose down -v

# Logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Accès MySQL direct
docker exec -it dekra_db mysql -u dekra_user -pDekraUserSecure2026 controle_technique
```

---

## 📁 Structure du projet

```
dekra/
├── docker-compose.yml
├── README.md
├── backend/
│   ├── prisma/schema.prisma      ← Schéma BDD
│   └── src/
│       ├── controllers/          ← Logique métier
│       ├── routes/               ← Endpoints API
│       ├── middleware/           ← JWT + rôles
│       └── prisma/seed.js        ← Données initiales
└── frontend/
    └── src/
        ├── pages/                ← Client / Tech / Admin
        ├── components/           ← Navbar, ThemeToggle
        ├── hooks/useAuth.jsx     ← Auth context
        └── api/axios.js          ← HTTP client
```

---

<div align="center">

**Développé par [TAWFIQ-0024](https://github.com/TAWFIQ-0024)**

*PFE 2026 — React 18 • Node.js • MySQL • Docker*

⭐ Star ce repo si tu le trouves utile !

</div>
