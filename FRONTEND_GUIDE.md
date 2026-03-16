# SysJuri Frontend - Guide complet

## Vue d'ensemble

Application web Angular 19 pour la gestion d'un cabinet juridique avec authentification, gestion des dossiers, tâches, délais et notifications.

## Installation et démarrage

### Prérequis
- Node.js 18+
- Angular CLI 19+
- npm 9+

### Installation

```bash
npm install
npm start
```

L'application sera accessible à `http://localhost:4200`

## Configuration

### Variables d'environnement

Créez un fichier `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api'
};
```

## Architecture

### Modèles de données

Les modèles sont définis dans `src/app/models/`:
- `auth.models.ts` - Authentification et rôles (RBAC)
- `dossier.models.ts` - Gestion des dossiers
- `tache.models.ts` - Gestion des tâches
- `delai.models.ts` - Délais procéduraux et rappels
- `notification.models.ts` - Notifications
- `agenda.models.ts` - Événements
- `consultation.models.ts` - Consultations payantes

### Services

Les services sont dans `src/app/services/`:

1. **AuthService** - Gestion authentification et JWT
2. **DossierService** - CRUD dossiers
3. **DocumentService** - Gestion documents
4. **TacheService** - Gestion tâches
5. **DelaiService** - Délais procéduraux
6. **NotificationService** - Notifications
7. **AgendaService** - Événements agenda
8. **ConsultationService** - Consultations
9. **AdminService** - Administration système

### Guards et Interceptors

#### AuthGuard (`src/app/guards/auth.guard.ts`)
Protège les routes - vérifie l'authentification

#### RoleGuard (`src/app/guards/role.guard.ts`)
Contrôle d'accès basé sur les rôles (RBAC)

#### AuthInterceptor (`src/app/interceptors/auth.interceptor.ts`)
- Ajoute le JWT aux requêtes
- Gère le refresh token automatique

#### ErrorInterceptor (`src/app/interceptors/error.interceptor.ts`)
- Intercepte les erreurs HTTP
- Log les erreurs

### Composants

#### Authentification
- **LoginComponent** - Page de connexion

#### Navigation
- **LayoutComponent** - Layout principal avec sidebar

#### Tableau de bord
- **DashboardComponent** - Page d'accueil avec statistiques

#### Dossiers
- **DossierListComponent** - Liste et création de dossiers
- **DossierDetailComponent** - Détails, documents, notifications

#### Administration
- **AdminPanelComponent** - Gestion utilisateurs, maintenance

## Structure des routes

```typescript
/login                    - Connexion
/dashboard               - Tableau de bord (protégé)
/dossiers                - Liste des dossiers (protégé)
/dossiers/:id            - Détail dossier (protégé)
/admin                   - Administration (protégé, rôle ADMIN)
```

## Authentification & RBAC

### Flux d'authentification

1. **Login**
   ```
   POST /api/auth/login
   {email: "user@cabinet.fr", password: "..."}
   
   Response:
   {
     token: "jwt_token",
     refreshToken: "refresh_token",
     utilisateur: {...}
   }
   ```

2. **Token stocké dans localStorage**
   ```typescript
   localStorage.setItem('token', response.token);
   localStorage.setItem('refreshToken', response.refreshToken);
   ```

3. **Utilisé dans AuthInterceptor**
   - Ajoute `Authorization: Bearer {token}` à chaque requête

4. **Refresh automatique**
   - Si 401, utilise refreshToken
   - Récupère nouveau token

### Rôles et Permissions

#### Rôles disponibles
```typescript
enum RoleType {
  ADMIN = 'ADMIN',                    // Tous les droits
  AVOCAT = 'AVOCAT',                  // Gestion complète
  ASSISTANTE_BUREAU = 'ASSISTANTE_BUREAU',     // Dossiers/Documents
  ASSISTANTE_TRIBUNAL = 'ASSISTANTE_TRIBUNAL'  // Tâches/Agenda
}
```

#### Exemple d'utilisation du RoleGuard

```typescript
{
  path: 'admin',
  component: AdminPanelComponent,
  canActivate: [AuthGuard, RoleGuard],
  data: { roles: [RoleType.ADMIN] }
}
```

## Fonctionnalités principales

### 1. Gestion des Dossiers
- Créer/Modifier/Supprimer dossiers
- Recherche par référence ou objet
- Classification par statut (OUVERT, EN_COURS, SUSPENDU, FERME, ARCHIVE)
- Historique des actions

### 2. Gestion des Documents
- Upload de fichiers
- Téléchargement
- Suppression
- Association aux dossiers

### 3. Gestion des Tâches
- Créer/Assigner tâches
- Suivi de l'état (A_FAIRE, EN_COURS, COMPLETEE, REMISE)
- Dates d'échéance
- Rappels automatiques

### 4. Délais Procéduraux
- Création et suivi
- États: A_VENIR, EN_RETARD, DEPASSEE, COMPLETEE
- Rappels automatiques
- Notifications au dépassement

### 5. Notifications
- Envoi par: EMAIL, SMS, IN_APP
- Types: Mise à jour dossier, Changement statut, Rappel délai, Tâche assignée
- Historique des messages
- Notifications au client

### 6. Agenda & Événements
- Création événements (Audience, Réunion, Rendez-vous)
- Lien avec dossiers
- Participants
- Rappels

### 7. Consultations Payantes
- Enregistrement consultations
- Suivi paiement (EN_ATTENTE, PAYE, ANNULE)
- Génération reçu (optionnel)

### 8. Administration
- Gestion utilisateurs (créer, modifier, activer/désactiver)
- Gestion rôles et permissions
- Mode maintenance
- Sauvegarde système
- Journalisation (audit log)

## Styles avec Tailwind CSS

Tous les composants utilisent les classes Tailwind pour le styling.

Exemples:
```html
<!-- Bouton -->
<button class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg">
  Cliquer
</button>

<!-- Carte -->
<div class="bg-white rounded-lg shadow p-6">
  Contenu
</div>

<!-- Tableau -->
<table class="w-full">
  <thead class="bg-gray-50">
    <tr>
      <th class="px-6 py-3 text-left text-sm font-semibold"></th>
    </tr>
  </thead>
</table>
```

## Étapes pour démarrer

### 1. Pré-configuration

Vérifier `src/app/app.config.ts` pour les interceptors:

```typescript
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from './interceptors/auth.interceptor';
import { ErrorInterceptor } from './interceptors/error.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    // ...
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: ErrorInterceptor, multi: true }
  ]
};
```

### 2. Tester l'authentification

```bash
npm start
# Naviguer à http://localhost:4200/login
# Utiliser les credentials du backend
```

### 3. Ajouter des fonctionnalités

Exemple: Créer un nouveau service

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class MyService {
  private apiUrl = 'http://localhost:8080/api/my-endpoint';

  constructor(private http: HttpClient) {}

  getData(): Observable<any> {
    return this.http.get(this.apiUrl);
  }
}
```

## Build pour production

```bash
npm run build
# Les fichiers seront dans dist/sysjuri-frontend
```

## Structure complète des fichiers

```
src/app/
├── app.component.ts/html/css
├── app.config.ts
├── app.routes.ts
│
├── models/
│   ├── auth.models.ts
│   ├── dossier.models.ts
│   ├── tache.models.ts
│   ├── delai.models.ts
│   ├── notification.models.ts
│   ├── agenda.models.ts
│   └── consultation.models.ts
│
├── services/
│   ├── auth.service.ts
│   ├── dossier.service.ts
│   ├── document.service.ts
│   ├── tache.service.ts
│   ├── delai.service.ts
│   ├── notification.service.ts
│   ├── agenda.service.ts
│   ├── consultation.service.ts
│   └── admin.service.ts
│
├── guards/
│   ├── auth.guard.ts
│   └── role.guard.ts
│
├── interceptors/
│   ├── auth.interceptor.ts
│   └── error.interceptor.ts
│
└── components/
    ├── auth/
    │   ├── login.component.ts/html/css
    │
    ├── layout/
    │   ├── layout.component.ts/html/css
    │
    ├── dashboard/
    │   ├── dashboard.component.ts/html/css
    │
    ├── dossiers/
    │   ├── dossier-list.component.ts/html/css
    │   ├── dossier-detail.component.ts/html/css
    │
    └── admin/
        └── admin-panel.component.ts/html/css
```

## Améliorations futures

- [ ] Interface pour gestion des délais avec calendrier
- [ ] Interface pour agenda (calendrier visuel)
- [ ] Interface pour gestion des consultations
- [ ] Dashboard avec graphiques
- [ ] Export dossiers (PDF/Excel)
- [ ] Mode hors ligne avec sync
- [ ] Application mobile (Ionic)
- [ ] Intégration IA (assistant)
- [ ] WebSocket pour notifications en temps réel

## Dépannage

### Erreur CORS
Vérifier `src/environments/environment.ts` - l'API doit être sur http://localhost:8080

### Token expiré
Le `AuthInterceptor` gère automatiquement le refresh

### Pas de données
Vérifier:
1. Backend en cours d'exécution
2. Base de données connectée
3. Console navigateur pour les erreurs

## Support

Pour questions sur:
- Angular: https://angular.dev
- Tailwind: https://tailwindcss.com
- TypeORM/NestJS: Voir BACKEND_SETUP.md
