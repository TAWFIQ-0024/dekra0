# 📁 DOSSIER PFE — DEKRA Contrôle Technique El Jadida

## Projet de Fin d'Études — Développement Web Full Stack

---

## 1. PRÉSENTATION DU PROJET

### Titre

**Application Web de Gestion des Réservations de Contrôle Technique Automobile**
Centre DEKRA — El Jadida, Maroc

### Contexte

Le Centre DEKRA El Jadida gérait ses réservations de contrôle technique de manière **manuelle** (téléphone, registres papier). Ce système causait :

- Perte de temps pour les clients et le personnel
- Risque d'erreurs et de doubles réservations
- Aucune traçabilité des contrôles effectués
- Impossibilité de consulter l'historique

### Objectif

Développer une **application web complète** qui digitalise et automatise la gestion des réservations de contrôle technique, avec trois espaces distincts selon le rôle de l'utilisateur.

---

## 2. ANALYSE DES BESOINS

### Acteurs du système

#### 👤 CLIENT

- S'inscrire avec ses coordonnées personnelles
- Enregistrer son/ses véhicule(s)
- Réserver un créneau de contrôle technique
- Recevoir une confirmation

#### 🔧 TECHNICIEN

- Consulter le planning des inspections du jour
- Voir les informations client et véhicule
- Saisir le résultat de l'inspection
- Accéder aux données véhicule (marque, modèle, immatriculation, année, kilométrage)

#### 👑 ADMINISTRATEUR

- Superviser l'ensemble du système
- Gérer les comptes utilisateurs (créer techniciens, supprimer comptes)
- Consulter les statistiques globales
- Exporter des rapports PDF
- Accéder à l'assistant IA

### Règles métier

1. Un client doit d'abord enregistrer un véhicule avant de réserver
2. Une réservation non honorée est **automatiquement annulée après 45 minutes**
3. Chaque réservation ne peut avoir qu'un seul résultat de contrôle
4. Seul le technicien peut saisir le résultat de l'inspection

---

## 3. ARCHITECTURE TECHNIQUE

### Stack technologique

```
┌──────────────────────────────────────────────────────┐
│                    FRONTEND                          │
│   React 18 + Vite + TailwindCSS + React Router      │
│              Port 3000 (Nginx)                       │
└────────────────────┬─────────────────────────────────┘
                     │ HTTP/REST API
                     │ JWT Token dans Header
┌────────────────────▼─────────────────────────────────┐
│                    BACKEND                           │
│         Node.js + Express.js + Prisma ORM           │
│                   Port 5001                          │
└────────────────────┬─────────────────────────────────┘
                     │ Prisma Client
┌────────────────────▼─────────────────────────────────┐
│                 BASE DE DONNÉES                      │
│                  MySQL 8.0                           │
│                   Port 3307                          │
└──────────────────────────────────────────────────────┘
```

### Déploiement — Docker Compose (5 services)

| Service         | Image          | Port | Rôle                  |
| --------------- | -------------- | ---- | --------------------- |
| `db`            | mysql:8        | 3307 | Base de données       |
| `backend`       | node:20-alpine | 5001 | API REST              |
| `frontend`      | nginx:alpine   | 3000 | Interface React       |
| `migrate`       | node:20-alpine | —    | Migrations (run once) |
| `prisma-studio` | node:20-alpine | 5555 | Admin BDD visuel      |

---

## 4. BASE DE DONNÉES — SCHÉMA PRISMA

### Modèles

```
User
├── id, nom, prenom, email, password (bcrypt)
├── telephone, role (CLIENT/TECHNICIEN/ADMIN)
├── createdAt, updatedAt
├── → vehicules[] (relation 1:N)
├── → reservations[] (relation 1:N)
└── → controles[] (technicien seulement)

Vehicule
├── id, immatriculation (unique), marque, modele
├── annee, carteGrise
├── → proprietaire (User)
└── → reservations[]

Reservation
├── id, dateRdv, heureRdv
├── statut: EN_ATTENTE → CONFIRMEE → EN_COURS → TERMINEE / ANNULEE
├── notes (optionnel — message du client)
├── → client (User), → vehicule (Vehicule)
└── → controle (1:1 optionnel)

Controle
├── id, resultat: FAVORABLE / CONTRE_VISITE / DEFAVORABLE
├── observations, kilometrage
├── dateControle, prochainControle
├── → reservation (1:1)
└── → technicien (User)
```

### Diagramme Relations

```
User (CLIENT) ──1:N──► Vehicule ──1:N──► Reservation ──1:1──► Controle
                                                                    │
                                              User (TECHNICIEN) ◄───┘
```

---

## 5. STRUCTURE DES FICHIERS

```
dekra-FIXED/
│
├── 📄 docker-compose.yml          ← Orchestration des 5 services
├── 📄 README.md                   ← Guide installation (Docker + Manuel)
├── 📄 DOSSIER_PFE.md              ← Ce fichier
│
├── 📁 backend/
│   ├── 📄 .env                    ← Variables d'environnement
│   ├── 📄 Dockerfile              ← Build image Node.js
│   ├── 📄 migrate.sh              ← Script migrations + seed
│   │
│   ├── 📁 prisma/
│   │   ├── 📄 schema.prisma       ← Schéma BDD (modèles, relations, enums)
│   │   └── 📄 seed.js             ← Données initiales (admin + tech)
│   │
│   └── 📁 src/
│       ├── 📄 index.js            ← Point d'entrée, enregistrement routes
│       │
│       ├── 📁 middleware/
│       │   └── 📄 auth.middleware.js  ← JWT verify + vérif. rôle
│       │
│       ├── 📁 routes/             ← Définition des endpoints API
│       │   ├── auth.routes.js     ← POST /login, POST /register
│       │   ├── reservation.routes.js ← GET/POST /reservations, /today
│       │   ├── vehicule.routes.js ← GET/POST/DELETE /vehicules
│       │   ├── controle.routes.js ← POST /controles
│       │   ├── admin.routes.js    ← GET /stats, /users (ADMIN only)
│       │   └── ai.routes.js       ← POST /ai/chat (assistant IA)
│       │
│       └── 📁 controllers/        ← Logique métier
│           ├── auth.controller.js     ← Register, Login, JWT
│           ├── reservation.controller.js ← CRUD + auto-cancel 45min
│           ├── vehicule.controller.js ← CRUD véhicules
│           ├── controle.controller.js ← Saisie résultat inspection
│           └── admin.controller.js    ← Stats, gestion users
│
└── 📁 frontend/
    ├── 📄 vite.config.js          ← Config Vite + proxy API
    ├── 📄 tailwind.config.js      ← Thème DEKRA (couleurs green)
    ├── 📄 nginx.conf              ← Config serveur production
    │
    └── 📁 src/
        ├── 📄 main.jsx            ← Point d'entrée React
        ├── 📄 App.jsx             ← Routes + protection par rôle
        ├── 📄 index.css           ← Styles globaux + variables
        │
        ├── 📁 api/
        │   └── axios.js          ← Instance Axios + token auto
        │
        ├── 📁 hooks/
        │   └── useAuth.jsx       ← Auth context (login/logout/user)
        │
        ├── 📁 context/
        │   └── ThemeContext.jsx  ← Dark/Light mode
        │
        ├── 📁 components/
        │   ├── Navbar.jsx        ← Navigation + rôle badge + déconnexion
        │   └── ThemeToggle.jsx   ← Bouton dark/light mode
        │
        └── 📁 pages/
            ├── Login.jsx              ← Authentification + comptes démo
            ├── Register.jsx           ← Inscription 2 étapes (smooth)
            ├── DashboardClient.jsx    ← Onboarding: véhicule → réservation
            ├── DashboardTechnicien.jsx← Planning inspections (lyoum+futur)
            ├── DashboardAdmin.jsx     ← Stats + charts + IA + users + PDF
            ├── MesVehicules.jsx       ← CRUD véhicules client
            ├── NouvelleReservation.jsx← Formulaire réservation
            ├── SaisieControle.jsx     ← Formulaire résultat inspection
            └── LandingPage.jsx        ← Page d'accueil publique
```

---

## 6. ROUTES API — DOCUMENTATION

### Authentification (Public)

| Méthode | Endpoint             | Description        | Body                                        |
| ------- | -------------------- | ------------------ | ------------------------------------------- |
| POST    | `/api/auth/register` | Inscription client | `{nom, prenom, email, password, telephone}` |
| POST    | `/api/auth/login`    | Connexion          | `{email, password}` → retourne JWT          |

### Client (JWT requis, rôle CLIENT)

| Méthode | Endpoint                        | Description         |
| ------- | ------------------------------- | ------------------- |
| GET     | `/api/vehicules`                | Mes véhicules       |
| POST    | `/api/vehicules`                | Ajouter véhicule    |
| DELETE  | `/api/vehicules/:id`            | Supprimer véhicule  |
| GET     | `/api/reservations`             | Mes réservations    |
| POST    | `/api/reservations`             | Créer réservation   |
| PUT     | `/api/reservations/:id/annuler` | Annuler réservation |

### Technicien (JWT requis, rôle TECHNICIEN)

| Méthode | Endpoint                       | Description                |
| ------- | ------------------------------ | -------------------------- |
| GET     | `/api/reservations/today`      | Planning du jour + futur   |
| PUT     | `/api/reservations/:id/statut` | Changer statut             |
| POST    | `/api/controles`               | Saisir résultat inspection |

### Admin (JWT requis, rôle ADMIN)

| Méthode | Endpoint                  | Description             |
| ------- | ------------------------- | ----------------------- |
| GET     | `/api/admin/stats`        | Statistiques globales   |
| GET     | `/api/admin/users`        | Liste utilisateurs      |
| POST    | `/api/admin/users`        | Créer utilisateur       |
| DELETE  | `/api/admin/users/:id`    | Supprimer utilisateur   |
| GET     | `/api/admin/reservations` | Toutes les réservations |

### IA (JWT requis, tout rôle)

| Méthode | Endpoint       | Description                      |
| ------- | -------------- | -------------------------------- |
| POST    | `/api/ai/chat` | Assistant IA (Darija + Français) |

---

## 7. SÉCURITÉ

### Authentification JWT

```
Client → POST /login → Serveur génère JWT (secret + 7j expiry)
                     → Client stocke JWT (localStorage)
Client → Requête protégée → Header: Authorization: Bearer <token>
                          → Middleware vérifie JWT
                          → Middleware vérifie rôle
                          → Accès accordé ou 401/403
```

### Hashage mots de passe

```javascript
// Inscription
const hash = await bcrypt.hash(password, 10); // 10 rounds

// Connexion
const valid = await bcrypt.compare(password, hash);
```

### Middleware de protection

```javascript
// auth.middleware.js
authenticate  → vérifie JWT (401 si invalide/expiré)
authorize(roles) → vérifie le rôle (403 si non autorisé)

// Utilisation
router.get('/today', authenticate, authorize('TECHNICIEN', 'ADMIN'), getTodayReservations);
```

---

## 8. FONCTIONNALITÉS AUTOMATISÉES

### Auto-annulation (45 minutes)

```
Déclenchement: À chaque appel GET /reservations/today
Logique:
  1. Trouver réservations EN_ATTENTE/CONFIRMEE des jours passés
  2. Trouver réservations d'aujourd'hui dont heure + 45min < maintenant
  3. Passer leur statut à ANNULEE
  4. Logger: "[Auto-cancel] N réservation(s) annulée(s)"
```

### Calcul date prochain contrôle

```
FAVORABLE     → +1 an automatiquement
CONTRE_VISITE → +2 mois automatiquement
DEFAVORABLE   → Pas de date (véhicule non conforme)
```

---

## 9. FLUX UTILISATEUR COMPLET

### Client — Parcours complet

```
/register → Inscription (2 étapes) → JWT stocké
/dashboard → Onboarding: Étape 1 (Ajouter véhicule) → Étape 2 (Réserver)
/vehicules → Formulaire véhicule (marque, modèle, immat., année)
/reservation/nouvelle → Choisir véhicule + date + heure + notes
→ Réservation créée (EN_ATTENTE)
[Jour J] → Technicien effectue inspection → Résultat FAVORABLE/CONTRE_VISITE/DEFAVORABLE
```

### Technicien — Parcours complet

```
/login → JWT stocké → redirect /technicien
/technicien → Planning (lyoum + futur) avec:
              - Nom client + téléphone
              - Véhicule (marque, modèle, immatriculation, année)
              - Heure RDV + date
              - Notes du client
→ Bouton "Saisir résultat"
/controle/:id → Formulaire:
              - Résultat: FAVORABLE / CONTRE_VISITE / DEFAVORABLE
              - Kilométrage (relevé compteur)
              - Observations / défauts constatés
              - Date prochain contrôle (auto-remplie)
→ Réservation TERMINEE
```

### Admin — Parcours complet

```
/login → redirect /admin
/admin (Dashboard) → Stats: clients, techniciens, réservations, véhicules
                  → Graphique donut: résultats contrôles
                  → Graphique barres: statuts réservations
                  → Tableau réservations récentes
                  → Export PDF rapport complet
/admin (Assistant AI) → Chat Darija+Français avec données réelles
/admin (Utilisateurs) → Créer technicien/admin, supprimer comptes
/admin (Réservations) → Voir toutes les réservations
```

---

## 10. COMPTES DE DÉMONSTRATION

| Rôle       | Email                    | Mot de passe | Accès                    |
| ---------- | ------------------------ | ------------ | ------------------------ |
| Admin      | admin@dekra.ma           | admin123     | Tout                     |
| Technicien | tech@dekra.ma            | Tech@1234    | Planning + Contrôles     |
| Client     | S'inscrire via /register | —            | Véhicules + Réservations |

---

## 11. PERSPECTIVES D'AMÉLIORATION

1. **Notifications SMS/Email** — Confirmation réservation, rappel J-1
2. **Application mobile** — React Native (iOS + Android)
3. **Rapports mensuels** — PDF automatique envoyé à la direction
4. **Calendrier interactif** — Vue planning mensuelle pour le technicien
5. **Intégration nationale** — Connexion au système DEKRA central
6. **Paiement en ligne** — Règlement avant le rendez-vous

---

_DEKRA Contrôle Technique — Centre El Jadida — PFE 2026_
_Développé avec React 18, Node.js, MySQL, Docker_
