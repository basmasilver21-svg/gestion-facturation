# Gestion Facturation

## Configuration Firebase

1. Créez un projet sur [Firebase Console](https://console.firebase.google.com)
2. Activez **Authentication** (Email/Password)
3. Activez **Realtime Database** (mode test pour démarrer)
4. Copiez votre config dans `src/services/firebaseConfig.js`

## Lancer l'application

```bash
# Terminal 1 — JSON Server (articles & catégories)
npm run server

# Terminal 2 — Application React
npm run dev
```

## Comptes de test

Créez vos comptes via la page `/login` (onglet Inscription) en choisissant le rôle.

## Structure Firebase Realtime Database

```
/users/{uid}        → profil utilisateur (nom, email, role)
/clients/{id}       → clients (nom, email, tel, adresse)
/factures/{id}      → factures (numero, client_id, articles[], totaux, statut)
```
