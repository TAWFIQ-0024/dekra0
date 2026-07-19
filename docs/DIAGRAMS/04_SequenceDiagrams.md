# Diagrammes de Séquence — Flux Principaux

## Flux 1 : Inscription et Première Réservation

```mermaid
sequenceDiagram
    participant Client as 👤 Client
    participant Frontend as 🌐 React Frontend
    participant Backend as 🔧 Node.js Backend
    participant Database as 🗄️ MySQL
    participant Email as 📧 Nodemailer

    Client->>Frontend: 1. Clique "S'inscrire"
    Frontend->>Frontend: 2. Affiche formulaire inscription
    Client->>Frontend: 3. Saisit nom, email, password, téléphone
    Frontend->>Backend: 4. POST /api/auth/register
    Backend->>Backend: 5. Valide input (email, password ≥6 chars)
    Backend->>Database: 6. Cherche email existant
    Database-->>Backend: Email inexistant ✅
    Backend->>Backend: 7. Hash password avec bcrypt (10 rounds)
    Backend->>Database: 8. INSERT User (nom, email, hash, role='CLIENT')
    Database-->>Backend: User créé (id=123)
    Backend->>Backend: 9. Générer JWT token
    Backend-->>Frontend: 10. return { user, token, message }
    Frontend->>Frontend: 11. localStorage.setItem('token', jwt)
    Frontend->>Frontend: 12. setState(user) → Redirection /dashboard
    
    note over Client,Email: === AJOUTER UN VEHICULE ===
    
    Client->>Frontend: 13. Clique "Ajouter véhicule"
    Frontend->>Frontend: 14. Affiche formulaire
    Client->>Frontend: 15. Saisit 12345-A-1, Renault, Clio, 2019
    Frontend->>Backend: 16. POST /api/vehicules (avec token JWT)
    Backend->>Backend: 17. Verify token → extract user.id
    Backend->>Database: 18. Check immatriculation unique
    Database-->>Backend: OK (inexistant)
    Backend->>Database: 19. INSERT Vehicule (proprietaireId=123)
    Database-->>Backend: Vehicule créé
    Backend-->>Frontend: 20. return { vehicule, message }
    Frontend->>Frontend: 21. Ajouter à liste locale
    Client->>Frontend: 22. Voit véhicule dans liste
    
    note over Client,Email: === CREER RESERVATION ===
    
    Client->>Frontend: 23. Clique "Nouvelle réservation"
    Frontend->>Frontend: 24. Affiche formulaire (véhicule présélectionné)
    Client->>Frontend: 25. Choisit date (02/06/2026), heure (09:00)
    Frontend->>Backend: 26. POST /api/reservations
    note over Backend: { vehiculeId: 1, dateRdv, heureRdv, notes }
    
    Backend->>Backend: 27. Verify token + user.role='CLIENT'
    Backend->>Database: 28. Check véhicule appartient au client
    Database-->>Backend: OK
    Backend->>Database: 29. Check créneau (dateRdv, heureRdv) libre
    Database-->>Backend: Créneau disponible ✅
    Backend->>Database: 30. INSERT Reservation (statut='EN_ATTENTE')
    Database-->>Backend: Reservation créée (id=500)
    
    Backend->>Email: 31. Envoyer email confirmation
    note over Email: Template HTML avec<br/>Date, Heure, Véhicule
    Email-->>Backend: Email envoyé ✅
    Backend-->>Frontend: 32. return { reservation, message }
    
    Frontend->>Frontend: 33. Message succès
    Frontend->>Frontend: 34. Redirection /dashboard (2sec)
    Client->>Frontend: 35. Voit réservation en statut "EN_ATTENTE"
    
    note over Client,Email: === CLIENT REÇOIT EMAIL ===
    Email-->>Client: 📧 Confirmation réservation
    Client->>Client: Lire: "Votre RDV le 02/06 à 09:00<br/>Renault Clio..."
```

---

## Flux 2 : Technicien Saisit Résultat Contrôle

```mermaid
sequenceDiagram
    participant Tech as 🔧 Technicien
    participant Frontend as 🌐 React Frontend
    participant Backend as 🔧 Backend
    participant Database as 🗄️ MySQL
    participant Client as 👤 Client

    Tech->>Frontend: 1. Matin: Se connecte
    Frontend->>Backend: 2. POST /api/auth/login
    note over Backend: email: tech@dekra.ma<br/>password: Tech@1234
    Backend->>Database: 3. SELECT User WHERE email
    Database-->>Backend: User trouvé + hash password
    Backend->>Backend: 4. Compare password avec bcrypt.compare()
    Backend->>Backend: 5. Générer JWT token
    Backend-->>Frontend: 6. return { user, token }
    Frontend->>Frontend: 7. localStorage.setItem token + user
    
    note over Tech,Client: === VOIR PLANNING DU JOUR ===
    
    Tech->>Frontend: 8. Clique "Planning du jour"
    Frontend->>Backend: 9. GET /api/reservations/today
    note over Backend: Avec token JWT
    Backend->>Backend: 10. Verify token + authorize('TECHNICIEN')
    Backend->>Database: 11. SELECT Reservation WHERE<br/>DATE(dateRdv)=TODAY<br/>AND statut IN (EN_ATTENTE, CONFIRMEE, EN_COURS)
    Database-->>Backend: [Reservation#500, Reservation#501, ...]
    Backend->>Backend: 12. JOIN Client, Vehicule info
    Backend-->>Frontend: 13. return [{ id, heure, client, vehicule }, ...]
    Frontend->>Frontend: 14. Affiche planning tableau
    note over Frontend: 🕐 09:00 — Mohammed Alaoui<br/>Renault Clio 12345-A-1<br/>Notes: "Problème freins"<br/>[Bouton: Démarrer]
    
    note over Tech,Client: === EFFECTUER CONTROLE ===
    
    Tech->>Frontend: 15. Clique bouton "Saisir résultat" (Reservation#500)
    Frontend->>Backend: 16. PUT /api/reservations/500/statut<br/>{ statut: 'EN_COURS' }
    Backend->>Database: 17. UPDATE Reservation SET statut='EN_COURS'
    Database-->>Backend: OK
    Tech->>Frontend: 18. Voit page "Saisie Contrôle"
    note over Frontend: Formulaire avec:<br/>- Résultat: [Favorable] [Contre-visite] [Défavorable]<br/>- Observations: <textarea><br/>- Kilométrage: <input><br/>- Prochain contrôle: <input date>
    
    Tech->>Frontend: 19. Effectue contrôle physique du véhicule ✔️
    Tech->>Frontend: 20. Choisit "FAVORABLE"
    Tech->>Frontend: 21. Saisit observations: "Véhicule conforme"
    Tech->>Frontend: 22. Enregistre km: 85000
    Tech->>Frontend: 23. Fixe prochain: 02/06/2028
    Tech->>Frontend: 24. Clique "Enregistrer"
    
    Frontend->>Backend: 25. POST /api/controles
    note over Backend: { reservationId: 500,<br/>resultat: 'FAVORABLE',<br/>observations: '...',<br/>kilometrage: 85000,<br/>prochainControle: '2028-06-02' }
    
    Backend->>Backend: 26. Verify token + authorize('TECHNICIEN')
    Backend->>Database: 27. Check Reservation existe + sans Controle
    Database-->>Backend: OK
    Backend->>Database: 28. INSERT Controle (resultat, km, next...)
    Database-->>Backend: Controle créé
    Backend->>Database: 29. UPDATE Reservation SET statut='TERMINEE'
    Database-->>Backend: OK
    Backend-->>Frontend: 30. return { controle, message }
    
    Frontend->>Frontend: 31. Message "Contrôle enregistré ✅"
    Frontend->>Frontend: 32. Redirection /technicien
    Tech->>Frontend: 33. Voit Reservation#500 avec badge "TERMINEE"
    
    note over Tech,Client: === CLIENT CONSULTE RESULTAT ===
    
    Client->>Frontend: 34. (Plus tard) Se connecte
    Client->>Frontend: 35. Clique "Mes réservations"
    Frontend->>Backend: 36. GET /api/reservations
    Backend->>Database: 37. SELECT Reservation WHERE clientId
    Database-->>Backend: [Reservation#500 + JOIN Controle]
    Backend-->>Frontend: 38. return [{ ..., controle: { resultat: FAVORABLE, ... }}]
    Frontend->>Frontend: 39. Affiche tableau
    note over Frontend: 02/06/2026 à 09:00 | Renault Clio<br/>Statut: TERMINEE | Résultat: ✅ FAVORABLE<br/>Prochain: 02/06/2028
    Client->>Frontend: 40. Voit résultat favorable! 🎉
```

---

## Flux 3 : Admin Gère Utilisateurs

```mermaid
sequenceDiagram
    participant Admin as 👨‍💼 Admin
    participant Frontend as 🌐 React
    participant Backend as 🔧 Backend
    participant Database as 🗄️ MySQL

    Admin->>Frontend: 1. Se connecte (admin@dekra.ma)
    Frontend->>Backend: 2. POST /api/auth/login
    Backend->>Backend: 3. Verify password + role='ADMIN'
    Backend-->>Frontend: 4. return token
    Frontend->>Frontend: 5. Redirection /admin
    
    note over Admin,Database: === CREER TECHNICIEN ===
    
    Admin->>Frontend: 6. Clique onglet "Utilisateurs"
    Frontend->>Frontend: 7. Affiche formulaire "Créer technicien"
    Admin->>Frontend: 8. Saisit: Idrissi, Karim, tech2@dekra.ma, password, rôle=TECHNICIEN
    Admin->>Frontend: 9. Clique "Créer"
    
    Frontend->>Backend: 10. POST /api/admin/users
    Backend->>Backend: 11. Verify token + authorize('ADMIN')
    Backend->>Database: 12. Check email tech2@dekra.ma existe
    Database-->>Backend: Inexistant
    Backend->>Backend: 13. Hash password
    Backend->>Database: 14. INSERT User (nom, prenom, email, hash, role='TECHNICIEN')
    Database-->>Backend: User créé (id=456)
    Backend-->>Frontend: 15. return { user, message }
    Frontend->>Frontend: 16. Ajouter utilisateur à liste
    Admin->>Frontend: 17. Voit "Idrissi Karim" dans liste (TECHNICIEN)
    
    note over Admin,Database: === VOIR STATS ===
    
    Admin->>Frontend: 18. Clique onglet "Dashboard"
    Frontend->>Backend: 19. GET /api/admin/stats
    Backend->>Backend: 20. Verify token + authorize('ADMIN')
    Backend->>Database: 21. COUNT(User WHERE role='CLIENT')
    Database-->>Backend: 15 clients
    Backend->>Database: 22. COUNT(User WHERE role='TECHNICIEN')
    Database-->>Backend: 3 techniciens
    Backend->>Database: 23. COUNT(Reservation)
    Database-->>Backend: 142 réservations
    Backend->>Database: 24. GROUP BY Controle.resultat
    Database-->>Backend: FAVORABLE: 120, CONTRE_VISITE: 18, DEFAVORABLE: 4
    Backend->>Backend: 25. SELECT dernières réservations
    Database-->>Backend: [Resa#500, Resa#501, ...]
    Backend-->>Frontend: 26. return { totaux, stats, recent }
    Frontend->>Frontend: 27. Affiche cards: 15 clients, 3 techs, 142 RDV, 150 véhicules
    Frontend->>Frontend: 28. Affiche pie/bar charts
    Admin->>Frontend: 29. Voit "FAVORABLE: 120 ✅"
```

---

## Flux 4 : Gestion des Erreurs — Email incorrect

```mermaid
sequenceDiagram
    participant Client as 👤 Client
    participant Frontend as 🌐 React
    participant Backend as 🔧 Backend

    Client->>Frontend: 1. Saisit email invalide (sansarobase.com)
    Frontend->>Frontend: 2. Validation regex email
    Frontend->>Frontend: 3. Affiche erreur rouge: "Email invalide"
    Client->>Frontend: 4. Corrige email (email@test.ma)
    Client->>Frontend: 5. Clique "Se connecter"
    
    Frontend->>Backend: 6. POST /api/auth/login
    Backend->>Database: 7. SELECT User WHERE email='email@test.ma'
    Database-->>Backend: User non trouvé
    Backend->>Backend: 8. Return 401 { message: "Email ou password incorrect" }
    Backend-->>Frontend: 9. return 401
    Frontend->>Frontend: 10. Affiche erreur: "Email ou mot de passe incorrect"
    Client->>Client: 11. Ressaye avec bon email
```

---

## Flux 5 : Double Réservation (Créneau déjà pris)

```mermaid
sequenceDiagram
    participant Client1 as 👤 Client 1
    participant Client2 as 👤 Client 2
    participant Frontend as 🌐 React
    participant Backend as 🔧 Backend
    participant Database as 🗄️ MySQL

    Client1->>Frontend: 1. Réserve 02/06, 09:00
    Client1->>Backend: 2. POST /api/reservations
    Backend->>Database: 3. Check (dateRdv='02/06', heureRdv='09:00') libre
    Database-->>Backend: Créneau libre ✅
    Backend->>Database: 4. INSERT Reservation (dateRdv, heureRdv, statut='EN_ATTENTE')
    Database-->>Backend: Reservation créée
    Backend-->>Frontend: 5. return { message: "Réservation confirmée" }
    Frontend->>Frontend: 6. Success message + redirection
    
    par Client 2 tente le même créneau
        Client2->>Frontend: 7. Réserve 02/06, 09:00
        Client2->>Backend: 8. POST /api/reservations
        Backend->>Database: 9. Check (dateRdv='02/06', heureRdv='09:00') libre
        Database-->>Backend: ❌ Créneau occupé (Reservation#500 EN_ATTENTE)
        Backend->>Backend: 10. Return 409 Conflict
        Backend-->>Frontend: { message: "Ce créneau est déjà réservé" }
        Frontend->>Frontend: 11. Affiche erreur rouge
        Client2->>Frontend: 12. Voit: "Ce créneau est déjà réservé — choisir autre heure"
        Client2->>Frontend: 13. Sélectionne 09:30
        Client2->>Backend: 14. POST /api/reservations (09:30)
        Backend->>Database: 15. Check libre ✅
        Backend->>Database: 16. INSERT Reservation
        Backend-->>Frontend: 17. Success
    end
```
