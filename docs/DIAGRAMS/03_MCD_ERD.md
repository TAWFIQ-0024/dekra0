# Modèle de Données — MCD (Modèle Conceptuel des Données)

## Vue d'ensemble

```mermaid
erDiagram
    USER ||--o{ VEHICULE : proprietaire
    USER ||--o{ RESERVATION : client
    USER ||--o{ CONTROLE : technicien
    VEHICULE ||--o{ RESERVATION : concerne
    RESERVATION ||--|| CONTROLE : genere
    
    USER {
        int id PK
        string nom
        string prenom
        string email UK
        string password
        string telephone
        enum role "CLIENT|TECHNICIEN|ADMIN"
        datetime createdAt
        datetime updatedAt
    }
    
    VEHICULE {
        int id PK
        string immatriculation UK
        string marque
        string modele
        int annee
        string carteGrise
        int proprietaireId FK
        datetime createdAt
        datetime updatedAt
    }
    
    RESERVATION {
        int id PK
        datetime dateRdv
        string heureRdv
        enum statut "EN_ATTENTE|CONFIRMEE|EN_COURS|TERMINEE|ANNULEE"
        string notes
        int clientId FK
        int vehiculeId FK
        datetime createdAt
        datetime updatedAt
    }
    
    CONTROLE {
        int id PK
        enum resultat "FAVORABLE|CONTRE_VISITE|DEFAVORABLE"
        string observations
        int kilometrage
        datetime dateControle
        datetime prochainControle
        int reservationId FK "UNIQUE"
        int technicienId FK
        datetime createdAt
        datetime updatedAt
    }
```

## Schéma relationnel détaillé

### Table USER
| Colonne | Type | Constraint | Description |
|---------|------|-----------|-------------|
| id | SERIAL | PRIMARY KEY | Identifiant unique |
| nom | VARCHAR(100) | NOT NULL | Nom de famille |
| prenom | VARCHAR(100) | NOT NULL | Prénom |
| email | VARCHAR(255) | UNIQUE, NOT NULL | Email pour connexion |
| password | VARCHAR(255) | NOT NULL | Mot de passe hashé bcrypt |
| telephone | VARCHAR(20) | NULL | Numéro de téléphone |
| role | ENUM | NOT NULL, DEFAULT='CLIENT' | CLIENT \| TECHNICIEN \| ADMIN |
| createdAt | TIMESTAMP | NOT NULL, DEFAULT=NOW() | Date création compte |
| updatedAt | TIMESTAMP | NOT NULL | Dernière modification |

**Index :**
- PRIMARY KEY (id)
- UNIQUE (email) → Requêtes de connexion rapides
- INDEX (role) → Filtrage par rôle (admin, statistiques)

---

### Table VEHICULE
| Colonne | Type | Constraint | Description |
|---------|------|-----------|-------------|
| id | SERIAL | PRIMARY KEY | Identifiant unique |
| immatriculation | VARCHAR(20) | UNIQUE, NOT NULL | Plaque d'immatriculation (ex: 12345-A-1) |
| marque | VARCHAR(100) | NOT NULL | Marque (Renault, Peugeot, etc.) |
| modele | VARCHAR(100) | NOT NULL | Modèle (Clio, 208, etc.) |
| annee | INTEGER | NOT NULL | Année de fabrication |
| carteGrise | VARCHAR(255) | NULL | Path/URL vers scan carte grise |
| proprietaireId | INTEGER | NOT NULL, FK(USER.id) | Propriétaire du véhicule |
| createdAt | TIMESTAMP | NOT NULL, DEFAULT=NOW() | Date enregistrement |
| updatedAt | TIMESTAMP | NOT NULL | Dernière modification |

**Index :**
- PRIMARY KEY (id)
- UNIQUE (immatriculation) → Éviter doublons
- FOREIGN KEY (proprietaireId) → Intégrité référentielle, CASCADE DELETE
- INDEX (proprietaireId) → Recherche véhicules par client

---

### Table RESERVATION
| Colonne | Type | Constraint | Description |
|---------|------|-----------|-------------|
| id | SERIAL | PRIMARY KEY | Identifiant unique |
| dateRdv | DATE | NOT NULL | Date du rendez-vous (≥ demain) |
| heureRdv | VARCHAR(5) | NOT NULL | Créneau horaire (HH:mm, ex: 09:00) |
| statut | ENUM | NOT NULL, DEFAULT='EN_ATTENTE' | État RDV (voir énumération) |
| notes | TEXT | NULL | Notes/observations du client |
| clientId | INTEGER | NOT NULL, FK(USER.id) | Client qui réserve |
| vehiculeId | INTEGER | NOT NULL, FK(VEHICULE.id) | Véhicule à contrôler |
| createdAt | TIMESTAMP | NOT NULL, DEFAULT=NOW() | Date création réservation |
| updatedAt | TIMESTAMP | NOT NULL | Dernière modification |

**Énumération STATUT :**
- `EN_ATTENTE` : Nouvelle réservation, en attente de confirmation
- `CONFIRMEE` : Admin a confirmé le créneau
- `EN_COURS` : Technicien a démarré le contrôle
- `TERMINEE` : Contrôle effectué, résultat enregistré
- `ANNULEE` : Client ou admin a annulé

**Constraints uniques (business) :**
- (dateRdv, heureRdv) : Un seul RDV par créneau horaire (éviter doubles)
  ```sql
  UNIQUE(dateRdv, heureRdv) WHERE statut IN ('EN_ATTENTE', 'CONFIRMEE', 'EN_COURS')
  ```

**Index :**
- PRIMARY KEY (id)
- FOREIGN KEY (clientId) → CASCADE DELETE (supprimer client → supprimer ses RDV)
- FOREIGN KEY (vehiculeId) → CASCADE DELETE (supprimer véhicule → supprimer ses RDV)
- INDEX (clientId) → Requêtes "mes réservations"
- INDEX (dateRdv) → Requêtes "réservations du jour"
- INDEX (statut) → Filtrage par statut (admin)

---

### Table CONTROLE
| Colonne | Type | Constraint | Description |
|---------|------|-----------|-------------|
| id | SERIAL | PRIMARY KEY | Identifiant unique |
| resultat | ENUM | NOT NULL | Favorable \| Contre-visite \| Défavorable |
| observations | TEXT | NULL | Observations technicien |
| kilometrage | INTEGER | NULL | KM au moment du contrôle |
| dateControle | TIMESTAMP | NOT NULL, DEFAULT=NOW() | Date/heure du contrôle |
| prochainControle | DATE | NULL | Date limite prochain contrôle obligatoire |
| reservationId | INTEGER | NOT NULL, FK(RESERVATION.id) | Réservation liée (UNIQUE = 1 contrôle/réservation) |
| technicienId | INTEGER | NOT NULL, FK(USER.id) | Technicien qui a effectué |
| createdAt | TIMESTAMP | NOT NULL, DEFAULT=NOW() | Date création enregistrement |
| updatedAt | TIMESTAMP | NOT NULL | Dernière modification |

**Énumération RESULTAT :**
- `FAVORABLE` ✅ : Véhicule conforme, pas d'anomalies
- `CONTRE_VISITE` ⚠️ : Défauts mineurs, contrôle supplémentaire nécessaire
- `DEFAVORABLE` ❌ : Défauts graves, non-conformité

**Index :**
- PRIMARY KEY (id)
- UNIQUE (reservationId) → 1 contrôle par réservation max
- FOREIGN KEY (reservationId) → CASCADE DELETE
- FOREIGN KEY (technicienId) → Soft delete (garder historique)
- INDEX (technicienId) → Statistiques par technicien
- INDEX (resultat) → Rapports par résultat

---

## Transitions d'état — Réservation

```
        ┌─────────────────────────────────────┐
        │        État initial: EN_ATTENTE      │
        │  (Nouvelle réservation, non vérifiée)│
        └─────────────────────────────────────┘
                    ↓ [Admin]
        ┌─────────────────────────────────────┐
        │        État: CONFIRMEE              │
        │   (Créneau validé par admin)        │
        └─────────────────────────────────────┘
                    ↓ [Technicien]
        ┌─────────────────────────────────────┐
        │        État: EN_COURS                │
        │   (Contrôle démarré)                │
        └─────────────────────────────────────┘
                    ↓ [Technicien]
        ┌─────────────────────────────────────┐
        │        État: TERMINEE               │
        │   (Résultat enregistré)             │
        └─────────────────────────────────────┘
        
        Transition possible depuis N'IMPORTE QUEL état:
        ┌─────────────────────────────────────┐
        │        État: ANNULEE                │
        │   (Client ou admin annule)          │
        └─────────────────────────────────────┘
```

---

## Intégrité des données

### Contraintes d'intégrité

1. **Intégrité d'entité**
   - Chaque table a une PRIMARY KEY
   - Pas d'enregistrements dupliqués

2. **Intégrité référentielle**
   ```sql
   -- Exemplaires:
   ALTER TABLE VEHICULE
   ADD FOREIGN KEY (proprietaireId) REFERENCES USER(id) ON DELETE CASCADE;
   
   ALTER TABLE RESERVATION
   ADD FOREIGN KEY (clientId) REFERENCES USER(id) ON DELETE CASCADE,
   ADD FOREIGN KEY (vehiculeId) REFERENCES VEHICULE(id) ON DELETE CASCADE;
   
   ALTER TABLE CONTROLE
   ADD FOREIGN KEY (reservationId) REFERENCES RESERVATION(id) ON DELETE CASCADE,
   ADD FOREIGN KEY (technicienId) REFERENCES USER(id) ON DELETE RESTRICT;
   ```

3. **Unicité métier**
   - `USER.email` : Un seul compte par email
   - `VEHICULE.immatriculation` : Une seule immatriculation enregistrée
   - `CONTROLE.reservationId` : Un seul contrôle par réservation
   - `(RESERVATION.dateRdv, heureRdv)` : Un seul RDV par créneau (avec filtre statut)

4. **Validations métier (application layer)**
   - dateRdv ≥ demain (pas RDV rétroactifs)
   - role ∈ {CLIENT, TECHNICIEN, ADMIN}
   - statut transitions validées
   - Mots de passe ≥ 6 caractères
   - Emails valides (format)

---

## Normalisations appliquées

### Forme Normale 1 (1NF)
✅ Respectée — Tous les attributs sont atomiques (pas de listes)

### Forme Normale 2 (2NF)
✅ Respectée — Tous les attributs dépendent de la clé primaire

### Forme Normale 3 (3NF)
✅ Respectée — Pas de dépendances transitives

**Exemple :** Année fabrication est dans VEHICULE (pas déduite d'autres colonnes)

---

## Performance — Indexation stratégique

| Colonne | Raison de l'index | Type |
|---------|------------------|------|
| USER.email | Connexion (login) rapide | UNIQUE |
| USER.role | Filtrage par rôle (stats) | B-TREE |
| VEHICULE.proprietaireId | Liste véhicules du client | B-TREE |
| VEHICULE.immatriculation | Unicité + recherche | UNIQUE |
| RESERVATION.clientId | "Mes réservations" | B-TREE |
| RESERVATION.dateRdv | Planning du jour | B-TREE |
| RESERVATION.statut | Filtrage réservations | B-TREE |
| CONTROLE.technicienId | Statistiques technicien | B-TREE |
| CONTROLE.resultat | Rapports résultats | B-TREE |

---

## Migrations Prisma

Chaque schéma change est versionné :

```bash
prisma migrate dev --name add_user_table
prisma migrate dev --name create_vehicule_reservation_controle
```

Fichiers générés dans `prisma/migrations/` → Replay safe en prod

---

## Exemple requêtes SQL

### Client voit ses réservations avec résultats
```sql
SELECT 
  r.id, r.dateRdv, r.heureRdv, r.statut,
  v.immatriculation, v.marque, v.modele,
  c.resultat, c.observations, c.prochainControle
FROM RESERVATION r
JOIN VEHICULE v ON r.vehiculeId = v.id
LEFT JOIN CONTROLE c ON r.id = c.reservationId
WHERE r.clientId = ?
ORDER BY r.dateRdv DESC;
```

### Planning du jour pour technicien
```sql
SELECT 
  r.id, r.heureRdv, r.statut,
  u.nom, u.prenom, u.telephone,
  v.marque, v.modele, v.immatriculation,
  r.notes
FROM RESERVATION r
JOIN USER u ON r.clientId = u.id
JOIN VEHICULE v ON r.vehiculeId = v.id
WHERE DATE(r.dateRdv) = CURRENT_DATE
  AND r.statut IN ('EN_ATTENTE', 'CONFIRMEE', 'EN_COURS')
ORDER BY r.heureRdv ASC;
```

### Statistiques admin
```sql
SELECT 
  COUNT(DISTINCT CASE WHEN u.role = 'CLIENT' THEN u.id END) AS total_clients,
  COUNT(DISTINCT CASE WHEN u.role = 'TECHNICIEN' THEN u.id END) AS total_techs,
  COUNT(r.id) AS total_reservations,
  COUNT(c.id) AS total_controles,
  c.resultat, COUNT(c.id) AS count
FROM USER u
LEFT JOIN RESERVATION r ON u.id = r.clientId
LEFT JOIN CONTROLE c ON r.id = c.reservationId
GROUP BY c.resultat;
```
