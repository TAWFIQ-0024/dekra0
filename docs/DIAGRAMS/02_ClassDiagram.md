# Class Diagram — Domain Model

```mermaid
classDiagram
    
    class User {
        -id: Int
        -nom: String
        -prenom: String
        -email: String (unique)
        -password: String (bcrypt)
        -telephone: String?
        -role: Role [CLIENT|TECHNICIEN|ADMIN]
        -createdAt: DateTime
        -updatedAt: DateTime
        --
        +register(data): User
        +login(email, password): JWT
        +updateProfile(data): User
        +changePassword(old, new): void
    }
    
    class Vehicule {
        -id: Int
        -immatriculation: String (unique)
        -marque: String
        -modele: String
        -annee: Int
        -carteGrise: String?
        -proprietaireId: Int (FK)
        -createdAt: DateTime
        -updatedAt: DateTime
        --
        +ajouter(): Vehicule
        +modifier(data): Vehicule
        +supprimer(): void
        +obtenirHistoriqueControles(): Controle[]
    }
    
    class Reservation {
        -id: Int
        -dateRdv: DateTime
        -heureRdv: String (HH:mm)
        -statut: Statut [EN_ATTENTE|CONFIRMEE|EN_COURS|TERMINEE|ANNULEE]
        -notes: String?
        -clientId: Int (FK)
        -vehiculeId: Int (FK)
        -createdAt: DateTime
        -updatedAt: DateTime
        --
        +creer(vehiculeId, dateRdv, heureRdv): Reservation
        +annuler(): void
        +changerStatut(nouveau): void
        +obtenirClient(): User
        +obtenirVehicule(): Vehicule
        +obtenirControle(): Controle?
    }
    
    class Controle {
        -id: Int
        -resultat: Resultat [FAVORABLE|CONTRE_VISITE|DEFAVORABLE]
        -observations: String?
        -kilometrage: Int?
        -dateControle: DateTime
        -prochainControle: DateTime?
        -reservationId: Int (FK unique)
        -technicienId: Int (FK)
        -createdAt: DateTime
        -updatedAt: DateTime
        --
        +saisir(resultat, observations, km, next): Controle
        +obtenir(): Controle
        +genererRapport(): PDF?
    }
    
    class NotificationEmail {
        -id: Int
        -type: String [CONFIRMATION|RESULTAT|RAPPEL]
        -destinataire: String
        -sujet: String
        -contenu: String (HTML)
        -dateSend: DateTime
        -statut: String [PENDING|SENT|FAILED]
        --
        +envoyer(user, template): void
        +envoyerConfirmation(reservation): void
        +envoyerRapportControle(controle): void
    }
    
    %% Relations
    User "1" --> "*" Vehicule : proprietaire
    User "1" --> "*" Reservation : client
    User "1" --> "*" Controle : technicien
    Vehicule "1" --> "*" Reservation : concerne
    Reservation "1" --> "0..1" Controle : genere
    
    %% Associations nommées
    User --|> Roles : "a un rôle"
    Reservation --|> StatutReservation : "possède"
    Controle --|> ResultatControle : "contient"
    
    %% Enums
    class Role {
        <<enumeration>>
        CLIENT
        TECHNICIEN
        ADMIN
    }
    
    class StatutReservation {
        <<enumeration>>
        EN_ATTENTE
        CONFIRMEE
        EN_COURS
        TERMINEE
        ANNULEE
    }
    
    class ResultatControle {
        <<enumeration>>
        FAVORABLE
        CONTRE_VISITE
        DEFAVORABLE
    }
```

## Description des classes

### User (Entité)
**Responsabilités :**
- Représenter un utilisateur du système
- Gérer l'authentification
- Maintenir le profil utilisateur

**Attributs clés :**
- `role` : Détermine les permissions (CLIENT, TECHNICIEN, ADMIN)
- `password` : Hashé bcryptjs, jamais en clair
- `email` : Unique pour identification

**Méthodes :**
- `register()` : Créer nouveau compte
- `login()` : Vérifier credentials + générer JWT
- `updateProfile()` : Modifier info perso
- `changePassword()` : Changer mot de passe

---

### Vehicule (Entité)
**Responsabilités :**
- Représenter un véhicule enregistré
- Lier véhicule à propriétaire
- Maintenir historique des contrôles

**Attributs clés :**
- `immatriculation` : Identifiant unique (comme la plaque d'immatriculation)
- `proprietaireId` : Clé étrangère User (propriétaire du véhicule)

**Méthodes :**
- `ajouter()` : Enregistrer nouveau véhicule
- `modifier()` : Mettre à jour infos
- `supprimer()` : Supprimer (cascade contrôles)
- `obtenirHistoriqueControles()` : Consulter tous contrôles

---

### Reservation (Entité)
**Responsabilités :**
- Représenter une réservation de contrôle technique
- Gérer le cycle de vie du RDV (création → confirmation → réalisation)

**Attributs clés :**
- `statut` : État du RDV (EN_ATTENTE → CONFIRMEE → EN_COURS → TERMINEE)
- `dateRdv` : Date du rendez-vous
- `heureRdv` : Créneau horaire (08:00, 08:30, etc.)

**Méthodes :**
- `creer()` : Nouvelle réservation
- `annuler()` : Annuler avant démarrage
- `changerStatut()` : Mise à jour par admin/tech
- `obtenirControle()` : Récupérer résultat si réalisé

**État-transitions :**
```
EN_ATTENTE --[client]--→ ANNULEE
    ↓ [admin]
CONFIRMEE --[tech]--→ EN_COURS --[tech]--→ TERMINEE
    ↑         ↓
    └─────← ANNULEE
```

---

### Controle (Entité)
**Responsabilités :**
- Représenter le contrôle technique réalisé
- Enregistrer résultats et observations
- Déterminer prochain contrôle obligatoire

**Attributs clés :**
- `resultat` : Favorable / Contre-visite / Défavorable
- `kilometrage` : KM au moment du contrôle
- `prochainControle` : Date limite prochain contrôle
- `technicienId` : Qui a effectué le contrôle

**Méthodes :**
- `saisir()` : Enregistrer résultat + observations
- `obtenir()` : Récupérer détails du contrôle
- `genererRapport()` : Export PDF (future)

---

### NotificationEmail (Service)
**Responsabilités :**
- Envoyer confirmations et rapports par email
- Gérer templates et contenu dynamique

**Attributs :**
- `type` : CONFIRMATION / RESULTAT / RAPPEL
- `statut` : PENDING / SENT / FAILED

**Méthodes :**
- `envoyer()` : Envoi générique Nodemailer
- `envoyerConfirmation()` : Email après réservation
- `envoyerRapportControle()` : Email résultat au client

---

## Relations principales

### User → Vehicule (1 → *)
Un client possède plusieurs véhicules. Une suppression de client entraîne suppression des véhicules (CASCADE).

### User → Reservation (1 → *)
Un client crée plusieurs réservations. Les RDV d'un client supprimé sont orphelins.

### Vehicule → Reservation (1 → *)
Un véhicule peut avoir plusieurs RDV au fil du temps.

### Reservation → Controle (1 → 0..1)
Une réservation génère 0 ou 1 contrôle (nullable, UNIQUE).

### User → Controle (technicien) (1 → *)
Un technicien effectue plusieurs contrôles.

---

## Patterns appliqués

### Repository Pattern
Chaque entité a des méthodes CRUD via Prisma:
```javascript
await prisma.user.create(), findUnique(), update(), delete()
```

### Service Pattern
Logique métier isolée dans controllers:
```javascript
// Exemple: créer réservation
const reservation = await prisma.reservation.create({...})
await sendEmail(user, emailTemplate)  // Logique métier
```

### Middleware Pattern
Auth validé avant chaque action:
```javascript
router.post('/vehicules', authenticate, authorize('CLIENT'), createVehicule)
```
