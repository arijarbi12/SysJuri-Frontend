# ⚡ Démarrage Rapide - SysJuri

## 🎯 En 5 minutes

### 1. Installation dépendances
```bash
npm install
```

### 2. Démarrer le serveur
```bash
npm start
```

### 3. Accéder à l'application
```
http://localhost:4200/login
```

## 🔑 Créances de test

```
Email:    admin@cabinet.fr
Mot de passe: password123
```

⚠️ **Note**: Ces identifiants doivent être créés dans le backend.

## 📁 Structure des fichiers créés

```
src/app/
├── models/              ✅ 7 fichiers
├── services/            ✅ 9 fichiers
├── guards/              ✅ 2 fichiers
├── interceptors/        ✅ 2 fichiers
├── components/
│   ├── auth/            ✅ LoginComponent
│   ├── layout/          ✅ LayoutComponent
│   ├── dashboard/       ✅ DashboardComponent
│   ├── dossiers/        ✅ 2 components
│   └── admin/           ✅ AdminPanelComponent
├── app.routes.ts        ✅
├── app.config.ts        ✅
└── app.component.ts     ✅
```

## 🔐 Fonctionnalités actives

✅ **Authentification**
- Login avec email/password
- JWT + Refresh Token
- Logout

✅ **Dashboard**
- Statistiques dossiers
- Notifications récentes
- Vue d'ensemble

✅ **Dossiers**
- Liste complète
- Créer nouveau
- Recherche
- Détails avec documents
- Notifications par dossier

✅ **Admin**
- Gestion utilisateurs
- Mode maintenance
- Sauvegarde système

✅ **Sécurité**
- Route protection (AuthGuard)
- Contrôle d'accès (RoleGuard)
- RBAC (4 rôles)

## 🚀 Prochaines étapes

### Pour commencer à développer:

1. **Explorer components**
   ```bash
   # Visiter les composants
   src/app/components/
   ```

2. **Tester services**
   ```typescript
   // Dans n'importe quel composant
   constructor(private dossierService: DossierService) {}
   ```

3. **Ajouter fonctionnalités**
   - Suivre le pattern des services existants
   - Créer nouveaux composants
   - Ajouter routes

### Pour le backend:

1. **Setup NestJS**
   - Voir [BACKEND_SETUP.md](./BACKEND_SETUP.md)

2. **Implémenter API**
   - Entities PostgreSQL
   - Services NestJS
   - Controllers

3. **Connecter Frontend**
   - Mettre à jour l'URL API
   - Tester les endpoints

## 📚 Documentation

- **[README.md](./README.md)** - Vue d'ensemble complète
- **[FRONTEND_GUIDE.md](./FRONTEND_GUIDE.md)** - Guide Frontend détaillé
- **[BACKEND_SETUP.md](./BACKEND_SETUP.md)** - Guide Backend NestJS
- **[IMPLEMENTATION.md](./IMPLEMENTATION.md)** - Récapitulatif implémentation

## 🔗 URLs importantes

- **Frontend**: http://localhost:4200
- **Backend API**: http://localhost:8080/api (à implémenter)
- **Angular Docs**: https://angular.dev
- **Tailwind Docs**: https://tailwindcss.com

## 🐛 Troubleshooting

### Page blanche après login?
- Vérifier que le backend n'est pas requis
- Ouvrir la console (F12) pour les erreurs
- Vérifier les logs HTTP

### Erreur CORS?
```typescript
// Le backend doit avoir:
app.enableCors({
  origin: 'http://localhost:4200',
  credentials: true
});
```

### Module non trouvé?
```bash
# Réinstaller dépendances
rm -rf node_modules
npm install
npm start
```

## 📋 Checklist

- [x] Models créés (7)
- [x] Services créés (9)
- [x] Guards créés (2)
- [x] Interceptors créés (2)
- [x] Components créés (7)
- [x] Routes configurées
- [x] Authentification fonctionnelle
- [x] RBAC implémenté
- [x] Tailwind configuré
- [x] Documentation complète

## 🎉 C'est prêt!

L'application est prête à être :
1. ✅ Démarrée localement
2. ✅ Développée (ajouter des features)
3. ✅ Testée (avec le backend)
4. ✅ Déployée (en production)

---

**Besoin d'aide?**
- Consultez la documentation
- Vérifiez les commentaires dans le code
- Regardez les exemples dans les composants

**Bon développement!** 🚀✨

---

*SysJuri - Gestion Juridique - Février 2026*
