# DEKRA Contrôle Technique — El Jadida 🏢

Système de gestion des réservations de contrôle technique automobile.

---

## 🚀 Lancement rapide (Docker — Recommandé)

```bash
# 1. Extraire et entrer dans le dossier
cd dekra

# 2. Lancer tout (build + migrations + seed)
docker-compose up --build

# 3. Accès
#   Frontend  → http://localhost:3000
#   API       → http://localhost:5001/api
#   DB Admin  → http://localhost:5555 (Prisma Studio)
```

**Comptes démo :**
| Rôle | Email | Mot de passe |
|------|-------|-------------|
| Admin | admin@dekra.ma | admin123 |
| Technicien | tech@dekra.ma | Tech@1234 |
| Client | S'inscrire via /register | — |

---

## 🛠️ Lancement MANUEL (sans Docker)

### Prérequis

- Node.js ≥ 18
- MySQL 8 (local ou WAMP/XAMPP)
- Git (optionnel)

---

### 1. Base de données MySQL

Ouvrir MySQL (WAMP, XAMPP, ou CLI) et créer la base :

```sql
CREATE DATABASE controle_technique CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'dekra_user'@'localhost' IDENTIFIED BY 'DekraUserSecure2026';
GRANT ALL PRIVILEGES ON controle_technique.* TO 'dekra_user'@'localhost';
FLUSH PRIVILEGES;
```

---

### 2. Backend (API Node.js)

```bash
cd backend

# Installer les dépendances
npm install

# Configurer l'environnement
cp .env.example .env
# Éditer .env et mettre :
# DATABASE_URL="mysql://dekra_user:DekraUserSecure2026@localhost:3306/controle_technique"
# JWT_SECRET="votre_secret_fort_minimum_64_caracteres"
```

**Éditer `backend/.env` :**

```env
DATABASE_URL="mysql://dekra_user:DekraUserSecure2026@localhost:3306/controle_technique"
JWT_SECRET="DEKRA_SECRET_KEY_2026_CHANGEZ_EN_PRODUCTION_MINIMUM_64_CHARS"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:5173"
ANTHROPIC_API_KEY=""
```

```bash
# Appliquer les migrations (crée les tables)
npx prisma@5 migrate deploy

# Générer le client Prisma
npx prisma@5 generate

# Seed initial (admin + tech)
npx prisma@5 db seed

# Lancer le serveur
npm run dev
# → API disponible sur http://localhost:5000
```

---

### 3. Frontend (React + Vite)

```bash
cd frontend

# Installer les dépendances
npm install

# Configurer l'API URL
# Créer le fichier frontend/.env.local :
echo 'VITE_API_URL=http://localhost:5000/api' > .env.local

# Lancer en développement
npm run dev
# → App disponible sur http://localhost:5173
```

---

### 4. Prisma Studio (optionnel — admin BDD visuel)

```bash
cd backend
npx prisma@5 studio
# → http://localhost:5555
```

---

## 📁 Structure du projet

```
dekra-FIXED/
├── backend/                  # API Node.js + Express
│   ├── src/
│   │   ├── controllers/      # Logique métier
│   │   ├── routes/           # Routes API
│   │   ├── middleware/       # Auth JWT, rôles
│   │   └── prisma/           # Client + seed
│   ├── prisma/
│   │   └── schema.prisma     # Schéma BDD
│   └── .env                  # Config (ne pas commiter!)
├── frontend/                 # React 18 + Vite + TailwindCSS
│   ├── src/
│   │   ├── pages/            # Composants pages
│   │   ├── components/       # Composants réutilisables
│   │   ├── hooks/            # useAuth, etc.
│   │   └── api/              # Axios config
│   └── .env.local            # VITE_API_URL (ne pas commiter!)
└── docker-compose.yml        # Orchestration Docker
```

---

## 🔗 Routes API principales

| Méthode | Route                   | Description        | Rôle       |
| ------- | ----------------------- | ------------------ | ---------- |
| POST    | /api/auth/login         | Connexion          | Public     |
| POST    | /api/auth/register      | Inscription client | Public     |
| GET     | /api/reservations       | Mes réservations   | CLIENT     |
| POST    | /api/reservations       | Créer réservation  | CLIENT     |
| GET     | /api/reservations/today | Planning du jour   | TECHNICIEN |
| POST    | /api/controles          | Saisir résultat    | TECHNICIEN |
| GET     | /api/admin/stats        | Statistiques       | ADMIN      |
| GET     | /api/admin/users        | Liste utilisateurs | ADMIN      |
| POST    | /api/ai/chat            | Assistant IA       | AUTH       |

---

## 🔒 Sécurité

- **JWT** — Tokens signés, expiration 7 jours
- **bcrypt** — Hash mots de passe (saltRounds: 10)
- **Middleware** — Vérification rôle sur chaque route
- **CORS** — Origines autorisées uniquement
- **Prisma** — Protection injections SQL

---

## 🐳 Commandes Docker utiles

```bash
# Lancer
docker-compose up --build

# Arrêter (garde les données)
docker-compose down

# Arrêter + supprimer toutes les données
docker-compose down -v

# Voir les logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Accéder au conteneur MySQL
docker exec -it dekra_db mysql -u dekra_user -pDekraUserSecure2026 controle_technique
```

---

## 📊 Schéma base de données

```
User (id, nom, prenom, email, password, telephone, role, createdAt)
  ├── Vehicule (id, marque, modele, immatriculation, annee, proprietaireId)
  └── Reservation (id, clientId, vehiculeId, dateRdv, heureRdv, statut, notes)
       └── Controle (id, reservationId, technicienId, resultat, observations, kilometrage)
```

**Statuts réservation :** `EN_ATTENTE` → `CONFIRMEE` → `EN_COURS` → `TERMINEE` / `ANNULEE`

**Résultats contrôle :** `FAVORABLE` / `CONTRE_VISITE` / `DEFAVORABLE`

---

## ⚡ Variables d'environnement importantes

### Backend (.env)

```env
DATABASE_URL=       # Connexion MySQL
JWT_SECRET=         # Secret JWT (min 64 chars)
ANTHROPIC_API_KEY=  # Pour l'assistant IA (optionnel)
EMAIL_USER=         # Gmail pour confirmations (optionnel)
EMAIL_PASS=         # App password Gmail (optionnel)
```

### Frontend (.env.local)

```env
VITE_API_URL=http://localhost:5000/api   # URL de l'API
```

---

_DEKRA Contrôle Technique — Centre El Jadida — PFE 2026_
