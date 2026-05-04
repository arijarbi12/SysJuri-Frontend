<<<<<<< HEAD
# SysJuri - Système de Gestion Juridique

## 📋 Description

**SysJuri** est une application web complète de gestion d'activité d'un cabinet juridique permettant :

✅ Gestion centralisée des dossiers/affaires  
✅ Suivi des échéances (audiences, appels, pourvoi, publications, réponses, etc.)  
✅ Accès à distance pour l'avocat ("mode remote")  
✅ Gestion des tâches des assistants  
✅ Informations client sur l'avancement du dossier  
✅ Authentification sécurisée avec RBAC (Role-Based Access Control)  
✅ Administration système (gestion utilisateurs, maintenance, audit log)  

## 🏗️ Architecture

### Frontend
- **Framework**: Angular 19 (Standalone)
- **Styling**: Tailwind CSS
- **HTTP Client**: Angular HttpClient
- **State Management**: RxJS Observables
- **Authentication**: JWT + Refresh Token

### Backend  
- **Framework**: NestJS
- **Database**: PostgreSQL
- **ORM**: TypeORM
- **Authentication**: JWT + Passport
- **Security**: bcrypt, helmet, cors

## 🚀 Démarrage rapide

### Frontend

```bash
npm install
npm start
# http://localhost:4200
```

### Backend

```bash
cd sysjuri-backend
npm install
npm run start:dev
# http://localhost:8080
```

### Base de données

```bash
docker run -d \
  -e POSTGRES_DB=sysjuri \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  postgres:15
```

## 📁 Structure du projet

```
sysjuri-frontend/
├── src/app/
│   ├── models/          # Modèles de données
│   ├── services/        # Services API
│   ├── guards/          # Route guards
│   ├── interceptors/    # HTTP interceptors
│   └── components/
│       ├── auth/        # Login
│       ├── layout/      # Layout principal
│       ├── dashboard/   # Tableau de bord
│       ├── dossiers/    # Gestion dossiers
│       └── admin/       # Administration
├── FRONTEND_GUIDE.md    # Documentation Frontend
└── BACKEND_SETUP.md     # Guide Backend
```

## 👥 Rôles et Permissions

| Rôle | Permissions |
|------|-------------|
| **Admin** | Contrôle total, gestion utilisateurs, maintenance |
| **Avocat** | Gestion complète dossiers, accès remote |
| **Assistante Bureau** | Gestion dossiers, documents, tâches |
| **Assistante Tribunal** | Gestion tâches, agenda, délais |

## 🔐 Authentification

### Flux d'authentification

1. **Login** (email + mot de passe)
2. **Création JWT** + Refresh Token
3. **Stockage** dans localStorage
4. **AuthInterceptor** ajoute JWT à chaque requête
5. **Refresh automatique** si token expiré (401)
6. **RoleGuard** valide les permissions

## 📊 Fonctionnalités principales

### 1. **Gestion des Dossiers**
- ✅ Créer/Modifier/Supprimer
- ✅ Recherche avancée
- ✅ Statuts multiples
- ✅ Historique des actions
- ✅ Client associé

### 2. **Gestion des Documents**
- ✅ Upload de fichiers
- ✅ Téléchargement
- ✅ Suppression
- ✅ Organisation par dossier

### 3. **Gestion des Tâches**
- ✅ Création et assignation
- ✅ Suivi d'état
- ✅ Dates d'échéance
- ✅ Rappels automatiques

### 4. **Délais Procéduraux**
- ✅ Suivi automatique
- ✅ États multiples
- ✅ Notifications deadline
- ✅ Rappels configurables

### 5. **Notifications**
- ✅ Canaux: EMAIL, SMS, IN_APP
- ✅ Types multiples
- ✅ Historique
- ✅ Notifications client

### 6. **Agenda & Événements**
- ✅ Audience, Réunion, Rendez-vous
- ✅ Participants
- ✅ Rappels automatiques

### 7. **Consultations Payantes**
- ✅ Enregistrement
- ✅ Suivi paiement
- ✅ Génération reçu

### 8. **Administration**
- ✅ Gestion utilisateurs
- ✅ RBAC (rôles/permissions)
- ✅ Mode maintenance
- ✅ Backup/Restore
- ✅ Audit log

## 🛠️ Technologies utilisées

- **Angular 19** - Framework Frontend
- **Tailwind CSS 4** - Styling
- **RxJS 7** - Reactive Programming
- **TypeScript 5** - Language
- **NestJS 10** - Backend Framework
- **PostgreSQL 15** - Database
- **TypeORM 0.3** - ORM
- **JWT** - Authentication
- **bcrypt** - Password hashing

## 📚 Documentation

Consultez les guides détaillés:

- **[FRONTEND_GUIDE.md](./FRONTEND_GUIDE.md)** - Guide complet Angular
- **[BACKEND_SETUP.md](./BACKEND_SETUP.md)** - Installation Backend NestJS

## 🌐 Endpoints API principaux

### Authentification
```
POST   /api/auth/login
POST   /api/auth/register
POST   /api/auth/refresh
```

### Dossiers
```
GET    /api/dossiers
GET    /api/dossiers/:id
POST   /api/dossiers
PUT    /api/dossiers/:id
DELETE /api/dossiers/:id
GET    /api/dossiers/search
```

### Autres modules
```
GET/POST /api/documents
GET/POST /api/taches
GET/POST /api/notifications
GET/POST /api/agenda
GET/POST /api/delais
GET/POST /api/consultations
GET/POST /api/admin/utilisateurs (Admin)
```

## 📝 Développement

### Installation dépendances
```bash
npm install
```

### Démarrage serveur dev
```bash
npm start
```

### Build production
```bash
npm run build
```

### Tests
```bash
npm test
npm run e2e
```

## 🐛 Dépannage

### Erreur CORS
Backend doit avoir CORS activé sur http://localhost:4200

### Token invalide
Vérifier JWT_SECRET dans .env du backend

### Pas de connexion API
Vérifier que le backend est en cours d'exécution sur http://localhost:8080

## 📄 Licence

MIT

---

**SysJuri** - Solution complète de gestion juridique  
Février 2026 ✨

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
=======
# SysJuri-Frontend
>>>>>>> 2e248c5ac819cb59b814cc6630df8333eb211787
