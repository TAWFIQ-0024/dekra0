# 📋 WORKFLOW COMPLET — Comment utiliser DEKRA

## 🚀 1. Lancer le projet
```bash
cd dekra
docker-compose up --build
```
Attendre ~2 minutes → http://localhost:3000

---

## 👤 2. RÔLE CLIENT (client@test.ma / Client@1234)

### Étape 1 — S'inscrire (ou utiliser compte démo)
- Page: **/** → cliquer "Accéder à l'application" → **/login**
- Ou créer un compte: **/register**

### Étape 2 — Ajouter un véhicule
- Dashboard → **"Mes Véhicules"** → "Ajouter un véhicule"
- Remplir: Immatriculation, Marque, Modèle, Année
- Exemple: `12345-B-2`, `Dacia`, `Logan`, `2020`

### Étape 3 — Réserver un RDV
- Dashboard → **"Nouvelle Réservation"**
- Choisir: Véhicule + Date + Heure + Notes optionnelles
- → Statut devient: **EN_ATTENTE**

### Étape 4 — Suivre le statut
- Dashboard client → voir statut de la réservation
- Statuts possibles: EN_ATTENTE → CONFIRMEE → EN_COURS → TERMINEE

---

## 🔧 3. RÔLE TECHNICIEN (tech@dekra.ma / Tech@1234)

### Étape 1 — Voir le planning du jour
- Dashboard technicien → liste des réservations du jour

### Étape 2 — Démarrer une inspection
- Cliquer "Démarrer" sur une réservation
- → Statut devient: **EN_COURS**

### Étape 3 — Saisir le résultat
- Aller sur **/controle/:id**
- Remplir: Résultat (FAVORABLE / DEFAVORABLE / CONTRE_VISITE)
- Ajouter: Observations, Kilométrage, Date prochain contrôle
- → Statut devient: **TERMINEE**

---

## 👑 4. RÔLE ADMIN (admin@dekra.ma / admin123)

### Dashboard
- Voir statistiques globales: clients, réservations, résultats
- Tab **"Réservations"** → toutes les réservations avec détails

### Gestion Utilisateurs
- Tab **"Utilisateurs"** → créer techniciens / supprimer comptes

### Assistant AI
- Tab **"Assistant AI"** → poser questions sur les données
- Exemples: "Analyse les stats", "Kifach npresenti projet?"

---

## 🗄️ 5. Base de données (phpMyAdmin)
- URL: **http://localhost:8085**
- User: `root` / Password: `DekraRootSecure2026`

---

## 🔌 6. API directe (Postman)
Base URL: `http://localhost:5001/api`

| Endpoint | Méthode | Description |
|----------|---------|-------------|
| /auth/login | POST | Connexion |
| /auth/register | POST | Inscription |
| /auth/me | GET | Profil connecté |
| /vehicules | GET/POST | Mes véhicules |
| /reservations | GET/POST | Mes réservations |
| /reservations/today | GET | Planning technicien |
| /controles | POST | Saisir résultat |
| /admin/stats | GET | Stats admin |
| /admin/users | GET/POST | Gestion users |
| /admin/reservations | GET | Toutes réservations |

---

## ⚠️ Résoudre les problèmes courants

| Problème | Solution |
|----------|---------|
| `docker-compose up` échoue | Vérifier Docker Desktop est démarré |
| Port 3000 occupé | `docker-compose down` puis relancer |
| DB ne démarre pas | `docker-compose down -v` (reset complet) |
| "Token invalide" | Vider localStorage: F12 → Application → Clear |
| Backend crash | `docker-compose logs backend` pour voir l'erreur |
