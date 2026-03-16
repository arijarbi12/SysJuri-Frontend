# Guide d'Utilisation - HomePage, Login & SignUp

## 📋 Vue d'ensemble

Le système a été configuré avec un flux d'authentification complet pour votre cabinet juridique SysJuri :

```
HomePage → (Créer un compte) → SignUp → Login → Dashboard
                   ↓
         (Se connecter) → Login → Dashboard
```

## 🏠 Page d'Accueil (HomePage)

**Fichier:** `src/app/pages/home.component.ts`

### Fonctionnalités:
- ✅ Design professionnel pour cabinet juridique
- ✅ Section d'accueil (Hero) avec appel à l'action
- ✅ 6 sections de fonctionnalités principales:
  - 📋 Gestion des Dossiers
  - 📅 Gestion des Audiences
  - 📄 Gestion des Documents
  - 💬 Communications Client
  - 🔐 Sécurité Renforcée
  - 📊 Rapports & Analytics
- ✅ Statistiques du cabinet
- ✅ 2 boutons principaux:
  - **"Se connecter"** → Redirige vers `/login`
  - **"Créer un compte"** → Redirige vers `/signup`
- ✅ Footer avec liens utiles
- ✅ Menu responsive mobile

### Thème Visuel:
- Gradient bleu-slate professionnel
- Icônes emoji pour une interface moderne
- Design épuré avec Tailwind CSS
- Responsive (mobile, tablet, desktop)

## 🔐 Page de Connexion (Login)

**Fichier:** `src/app/pages/login.component.ts`

### Fonctionnalités:
- ✅ Formulaire avec email et mot de passe
- ✅ Authentification JWT sécurisée
- ✅ Gestion des erreurs
- ✅ Redirection vers Dashboard après connexion réussie
- ✅ Lien vers la page d'accueil

### Flow:
1. Saisir email et mot de passe
2. Cliquer "Se connecter"
3. Authentification via API `/auth/login`
4. Si succès → Redirection vers `/dashboard`
5. Si erreur → Affichage du message d'erreur

## 📝 Page d'Inscription (SignUp)

**Fichier:** `src/app/pages/signup.component.ts`

### Champs du formulaire:
- 📧 **Email** - Adresse de connexion
- 👤 **Nom complet**
- 🔐 **Mot de passe** - Minimum 8 caractères
- 🔐 **Confirmation mot de passe** - Doit correspondre
- ⚖️ **Spécialité juridique** - Sélection parmi:
  - Droit civil
  - Droit pénal
  - Droit commercial
  - Droit fiscal
  - Droit du travail
  - Droit immobilier
  - Droit de la famille
  - Droit administratif
  - Autre

### Validations:
- ✅ Tous les champs requis
- ✅ Vérification que les mots de passe correspondent
- ✅ Minimum 8 caractères pour le mot de passe
- ✅ Format email valide
- ✅ Messages d'erreur détaillés

### Flow:
1. Remplir le formulaire d'inscription
2. Cliquer "Créer mon compte"
3. Envoi à API `/auth/register`
4. Si succès → Redirection vers `/login` après 2 secondes
5. Si erreur → Affichage du message d'erreur

## 🛣️ Routes Configurées

**Fichier:** `src/app/app.routes.ts`

```typescript
{
  path: '',
  component: HomeComponent
}

{
  path: 'login',
  component: LoginComponent
}

{
  path: 'signup',
  component: SignupComponent
}

{
  path: 'dashboard',
  component: DashboardComponent,
  canActivate: [authGuard]
}

{
  path: 'admin/*',
  component: AdminComponent,
  canActivate: [authGuard, roleGuard],
  data: { roles: ['ADMIN'] }
}
```

## 🎯 Flux d'Utilisation Complet

### Nouveau client - Créer un compte:
1. `http://localhost:4200/` → Page d'accueil s'affiche ✓
2. Clic bouton "📝 Créer un compte"
3. Redirection vers `/signup` - Page d'inscription s'affiche
4. Remplir le formulaire (email, nom, mot de passe, spécialité)
5. Clic "✨ Créer mon compte"
6. Appel API `/auth/register`
7. Redirection vers `/login` - Page de connexion s'affiche
8. Saisir email et mot de passe
9. Clic "🔓 Se connecter"
10. Appel API `/auth/login`
11. Redirection vers `/dashboard` - Dashboard s'affiche ✓

### Client existant - Se connecter:
1. `http://localhost:4200/` → Page d'accueil s'affiche ✓
2. Clic bouton "🔓 Se connecter"
3. Redirection vers `/login` - Page de connexion s'affiche
4. Saisir email et mot de passe
5. Clic "🔓 Se connecter"
6. Appel API `/auth/login`
7. Redirection vers `/dashboard` - Dashboard s'affiche ✓

## 🔌 Intégration Backend

### Endpoints requis:

#### 1. Inscription (Registration)
```
POST /auth/register
Body:
{
  "email": "user@example.com",
  "nom": "Jean Dupont",
  "password": "password123",
  "specialite": "droit-civil"
}
```

#### 2. Connexion (Login)
```
POST /auth/login
Body:
{
  "email": "user@example.com",
  "password": "password123"
}
Response:
{
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "nom": "Jean Dupont",
    "email": "user@example.com",
    "role": "USER",
    "active": true
  }
}
```

## 🎨 Customisation du Design

Le design utilise **Tailwind CSS** pour une personnalisation facile:

### Couleurs principales:
- **Primaire:** `from-blue-600 to-blue-700` (Bleu professionnel)
- **Gradient:** `from-blue-600 via-blue-700 to-slate-900` (Arrière-plan)
- **Texte principal:** `text-gray-900`
- **Texte secondaire:** `text-blue-100`

### Pour modifier les couleurs:
Éditez les fichiers des composants et remplacez les classes Tailwind ou modifiez `tailwind.config.js`.

## 📱 Responsive Design

- ✅ Desktop (lg:) - 2 colonnes
- ✅ Tablet (md:) - Adaptation
- ✅ Mobile - Boutons flottants en bas à droite

## 🔒 Sécurité

- ✅ Authentification JWT (Access Token)
- ✅ Stockage du token en localStorage
- ✅ Guards de route pour protéger le dashboard
- ✅ Intercepteur d'authentification pour les requêtes API
- ✅ Validation des formulaires
- ✅ Messages d'erreur génériques pour sécurité

## 📱 Testing des Fonctionnalités

### Tester la page d'accueil:
```
URL: http://localhost:4200
Comportement attendu:
- Page avec design professionnel pour cabinet juridique
- 2 boutons visibles: "Se connecter" et "Créer un compte"
- Sections de fonctionnalités visibles
- Footer avec informations
```

### Tester la création de compte:
```
1. Clic sur "Créer un compte" depuis la page d'accueil
2. Remplir le formulaire
3. Vérifier les validations (mots de passe, etc.)
4. Clic "Créer mon compte"
5. Vérifier redirection vers login
```

### Tester la connexion:
```
1. Clic sur "Se connecter" depuis la page d'accueil ou signup
2. Saisir credentials
3. Clic "Se connecter"
4. Vérifier redirection vers dashboard
```

## 🚀 Prochaines Étapes

1. **Configurer le backend** pour les endpoints `/auth/register` et `/auth/login`
2. **Tester les formulaires** avec des données réelles
3. **Personnaliser les textes** selon vos besoins
4. **Ajouter une page de profil** utilisateur
5. **Implémenter la gestion des rôles** (ADMIN, USER, etc.)
6. **Ajouter la réinitialisation de mot de passe**
7. **Implémenter la vérification d'email**

## 📝 Notes Importantes

- La page d'accueil appelle maintenant par défaut sur `http://localhost:4200`
- Les tokens JWT sont stockés dans localStorage
- Les pages de login/signup nécessitent un backend fonctionnel
- Le dashboard est protégé par `authGuard`
- Les pages admin sont protégées par `authGuard` et `roleGuard`

---

**Créé le:** 15 Février 2026  
**Version:** 1.0  
**Projet:** SysJuri - Système de Gestion Juridique Centralisé
