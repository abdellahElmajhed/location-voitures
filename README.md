# LocationTadla

Application web complete de location de voitures:
- Frontend: React + Vite
- Backend: PHP (API REST JSON)
- Base de donnees: MySQL

## Organisation des dossiers

```txt
projet_location/
  frontend/
    src/
      components/
      context/
      pages/
      services/
  backend/
    api/
      index.php
      .htaccess
    config/
      config.php
      Database.php
    middleware/
      auth.php
    sql/
      schema.sql
    uploads/
```

## Installation locale

### 1) Base de donnees
1. Creer la base avec `backend/sql/schema.sql`.
2. Modifier `backend/config/config.php` avec vos identifiants MySQL.

### 2) Backend PHP
1. Copier le dossier `backend` dans `htdocs/LocationTadla` (XAMPP/WAMP), ou servir avec Apache/Nginx.
2. URL API attendue par le frontend: `http://localhost/LocationTadla/backend/api`.

### 3) Frontend React
```bash
cd frontend
npm install
npm run dev
```

## Routes API disponibles

- `POST /register`
- `POST /login`
- `POST /logout`
- `GET /cars`
- `GET /cars/{id}`
- `POST /cars` (auth)
- `PUT /cars/{id}` (auth)
- `DELETE /cars/{id}` (auth)
- `GET /stats` (auth)
- `POST /contacts`

## Exemple connexion React -> PHP

Le fichier `frontend/src/services/api.js` utilise Axios:
- base URL du backend
- envoi automatique du token `Bearer` depuis `localStorage`

## Fonctionnalites incluses

- Site public: Home, Cars, CarDetails, About, Contact
- Auth admin: SignUp, Login, Logout
- Protection des routes admin
- Dashboard admin (stats + graphique)
- CRUD voitures (Add / Edit / Delete / List)
- Filtres et recherche en temps reel sur les voitures
- Design responsive moderne
