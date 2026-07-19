# 📋 Présentation Générale & Rapport de Fonctionnement — DEKRA

Ce document contient un **Overview** complet du projet de gestion des réservations pour le centre de contrôle technique **DEKRA El Jadida**, après sa migration réussie vers **MySQL** et l'ajustement du port du Frontend sur le port **5173**.

---

## 🏗️ Architecture Globale du Projet (3-Tiers)

Le projet est entièrement conteneurisé avec **Docker** et s'articule autour de 3 composants principaux (Services) qui communiquent de façon fluide au sein d'un réseau isolé (`dekra_network`) :

```
             ┌──────────────────────────────────────────────────┐
             │            💻 NAVIGATEUR UTILISATEUR             │
             │             http://localhost:5173                │
             └───────────────────────┬──────────────────────────┘
                                     │
                                     │ (Requêtes HTTP / API)
                                     ▼
             ┌──────────────────────────────────────────────────┐
             │       🖥️ TIER 1 : PRESENTATION (Frontend)        │
             │           Conteneur : dekra_frontend             │
             │               Nginx + React 18                   │
             │           Écoute sur le port : 5173              │
             └───────────────────────┬──────────────────────────┘
                                     │
                                     │ (Proxy /api → backend:5000)
                                     ▼
             ┌──────────────────────────────────────────────────┐
             │      ⚙️ TIER 2 : LOGIQUE METIER (Backend)        │
             │            Conteneur : dekra_backend             │
             │            Node.js + Express + Prisma            │
             │           Écoute sur le port : 5000              │
             └───────────────────────┬──────────────────────────┘
                                     │
                                     │ (Protocole mysql://)
                                     ▼
             ┌──────────────────────────────────────────────────┐
             │           🗄️ TIER 3 : DONNEES (Database)         │
             │              Conteneur : dekra_db                │
             │                    MySQL 8.0                     │
             │           Écoute sur le port : 3306              │
             └──────────────────────────────────────────────────┘
```

---

## 🎛️ Cartographie Complète des Ports & Fichiers de Configuration

Voici la configuration exacte de chaque composant du projet :

| Composant | Service Docker | Port Externe | Port Interne | Fichier de Configuration de Base |
| :--- | :--- | :--- | :--- | :--- |
| **Database** | `db` | `3306` | `3306` | `mysql:8.0.45` |
| **Backend** | `backend` | `5000` | `5000` | [backend/src/index.js](file:///c:/Users/USER/Downloads/controle-technique-dekra-FINAL/controle-technique/backend/src/index.js) |
| **Migrate** | `migrate` | *Aucun* | *Aucun* | [backend/prisma/schema.prisma](file:///c:/Users/USER/Downloads/controle-technique-dekra-FINAL/controle-technique/backend/prisma/schema.prisma) |
| **Frontend** | `frontend` | `5173` | `5173` | [frontend/nginx.conf](file:///c:/Users/USER/Downloads/controle-technique-dekra-FINAL/controle-technique/frontend/nginx.conf) |

---

## 📊 Modèle de Données & Relations (Base de Données MySQL)

Prisma gère la création des tables dans MySQL avec 4 modèles interconnectés :

1. **User (Utilisateur)** : Gère les comptes et les rôles (`CLIENT`, `TECHNICIEN`, `ADMIN`).
2. **Vehicule** : Chaque véhicule appartient à un utilisateur (`CLIENT`).
3. **Reservation** : Contient la date, l'heure et l'état d'un rendez-vous de contrôle technique.
4. **Controle** : Enregistré par un `TECHNICIEN` après inspection d'un véhicule (résultat favorable, défavorable ou contre-visite).

---

## 🐳 Résultat Attendu après le Lancement de `docker compose -f compose.prod.yml up --build`

Dès que vous lancez l'application dans votre terminal, voici la séquence d'événements automatiques :

1. **Démarrage de la DB** : Le conteneur `dekra_db` lance MySQL. Les données sont persistées dans le volume `mysql_data`.
2. **Migration & Seed (Automatique)** : Le conteneur `dekra_migrate` attend que la base de données soit prête, puis :
   * Applique le schéma de données (crée les tables) via `npx prisma db push`.
   * Injecte les comptes de démonstration via `node src/prisma/seed.js`.
3. **Démarrage du Backend** : Le conteneur `dekra_backend` démarre le serveur Express sur le port `5000`.
4. **Démarrage du Frontend** : Le conteneur `dekra_frontend` compile l'application React et lance **Nginx** sur le port `5173`.

---

## 🔑 Comptes de Démonstration Disponibles

| Rôle | Adresse Email | Mot de Passe |
| :--- | :--- | :--- |
| **Administrateur** | `admin@dekra.ma` | `Admin@1234` |
| **Technicien** | `tech@dekra.ma` | `Tech@1234` |
| **Client** | `client@test.ma` | `Client@1234` |

---

## 🛡️ Sécurité & Fonctionnalités Clés Implémentées
* **Hachage des mots de passe** : Chiffrés avec `bcryptjs` (10 rounds de sel).
* **Authentification** : Gestion des sessions sécurisée via des jetons **JWT** (JSON Web Tokens).
* **Validation des entrées** : Protection contre les injections SQL et les entrées erronées via `express-validator` et `Prisma ORM`.
* **Réseau Isolé** : Communication inter-services sécurisée à l'intérieur du réseau Docker `dekra_network`.
