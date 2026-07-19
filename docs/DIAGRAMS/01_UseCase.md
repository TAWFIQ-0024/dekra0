# Use Case Diagram — DEKRA Gestion Réservation

```mermaid
graph TB
    subgraph "Acteurs Externes"
        Client["👤 Client"]
        Tech["🔧 Technicien"]
        Admin["👨‍💼 Admin"]
        Email["📧 Système Email"]
    end
    
    subgraph "Système DEKRA"
        UC1["Authentification<br/>(Register/Login)"]
        UC2["Gérer Véhicule<br/>(CRUD)"]
        UC3["Créer Réservation"]
        UC4["Consulter<br/>Réservation"]
        UC5["Annuler<br/>Réservation"]
        UC6["Saisir Résultat<br/>Contrôle"]
        UC7["Voir Planning<br/>du Jour"]
        UC8["Gérer<br/>Utilisateurs"]
        UC9["Consulter<br/>Statistiques"]
        UC10["Consulter<br/>Historique"]
        UC11["Générer<br/>Email Confirmation"]
    end
    
    Client -->|S'inscrire| UC1
    Client -->|Se connecter| UC1
    Client -->|Ajouter/Modifier/Supprimer| UC2
    Client -->|Réserver créneau| UC3
    Client -->|Voir RDV| UC4
    Client -->|Annuler RDV| UC5
    Client -->|Voir résultats| UC10
    Client -->|Consulter dashboard| UC4
    
    Tech -->|Se connecter| UC1
    Tech -->|Voir planning| UC7
    Tech -->|Enregistrer résultat| UC6
    Tech -->|Voir réservations| UC4
    
    Admin -->|Se connecter| UC1
    Admin -->|Créer/Supprimer tech| UC8
    Admin -->|Voir stats| UC9
    Admin -->|Gérer réservations| UC4
    
    UC3 -->|Déclenche| UC11
    UC11 -->|Envoie notification| Email
    UC8 -->|Gérer| Admin
    
    style Client fill:#e1f5ff
    style Tech fill:#e8f5e9
    style Admin fill:#f3e5f5
    style Email fill:#fff3e0
```

## Description des cas d'usage

### UC1 — Authentification
- **Acteurs :** Client, Technicien, Admin
- **Pré-condition :** Accès au site
- **Scénario normal :**
  1. Utilisateur saisit email/password
  2. Système vérifie credentials
  3. Token JWT généré et stocké
  4. Redirection vers dashboard approprié
- **Scénario alternatif :** Email/password incorrects → Message erreur

### UC2 — Gérer Véhicule
- **Acteurs :** Client
- **Pré-condition :** Connecté (CLIENT)
- **Scénario normal :**
  1. Cliquer "Ajouter véhicule"
  2. Saisir immatriculation, marque, modèle, année
  3. Valider → Enregistrement BD
  4. Afficher dans liste véhicules

### UC3 — Créer Réservation
- **Acteurs :** Client
- **Pré-condition :** Connecté + minimum 1 véhicule
- **Scénario normal :**
  1. Sélectionner véhicule
  2. Choisir date (≥ demain)
  3. Choisir créneau horaire libre
  4. Ajouter notes optionnelles
  5. Confirmer → Email envoyé
- **Post-condition :** Réservation EN_ATTENTE, email confirmation client

### UC4 — Consulter Réservation
- **Acteurs :** Client, Tech, Admin
- **Pré-condition :** Connecté
- **Résultat :** Liste réservations avec statut et résultats

### UC5 — Annuler Réservation
- **Acteurs :** Client
- **Pré-condition :** Réservation EN_ATTENTE ou CONFIRMEE
- **Scénario normal :**
  1. Cliquer bouton "Annuler"
  2. Confirmer
  3. Statut passe à ANNULEE

### UC6 — Saisir Résultat Contrôle
- **Acteurs :** Technicien
- **Pré-condition :** Réservation EN_COURS
- **Scénario normal :**
  1. Voir planning RDV du jour
  2. Cliquer "Saisir résultat"
  3. Choisir résultat (Favorable/Contre-visite/Défavorable)
  4. Enregistrer observations
  5. Confirmer → Statut TERMINEE
- **Post-condition :** Contrôle enregistré, client peut voir résultat

### UC7 — Voir Planning du Jour
- **Acteurs :** Technicien
- **Pré-condition :** Connecté (TECHNICIEN)
- **Résultat :** Liste RDV du jour avec clients et véhicules

### UC8 — Gérer Utilisateurs
- **Acteurs :** Admin
- **Pré-condition :** Connecté (ADMIN)
- **Scénario normal :**
  1. Voir liste utilisateurs
  2. Créer nouveau technicien (form)
  3. Supprimer utilisateur
- **Champs création :** Nom, Prénom, Email, Password, Rôle

### UC9 — Consulter Statistiques
- **Acteurs :** Admin
- **Pré-condition :** Connecté (ADMIN)
- **Affichages :**
  - Total clients, techniciens, réservations, véhicules
  - Répartition résultats contrôles
  - Historique dernières réservations
  - Taux de réussite controls

### UC10 — Consulter Historique
- **Acteurs :** Client
- **Pré-condition :** Connecté (CLIENT)
- **Résultat :** Tableau complet réservations + résultats + dates prochains contrôles

### UC11 — Générer Email Confirmation
- **Acteurs :** Système (Nodemailer)
- **Pré-condition :** Nouvelle réservation créée
- **Contenu :** Date, heure, véhicule, client, instructions
- **Livraison :** Gmail SMTP
