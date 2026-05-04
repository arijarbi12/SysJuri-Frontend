# ⚖️ SysJuri - Système de Gestion Juridique

SysJuri est une application web complète de gestion d’activité d’un cabinet juridique.  
Elle permet de centraliser les dossiers, les utilisateurs, l’agenda, les délais procéduraux, les rappels, les tâches internes, les notifications client, les consultations et les paiements.

---

## 📋 Description

SysJuri est une plateforme full-stack moderne destinée aux cabinets juridiques.  
Elle facilite l’organisation du travail, le suivi des dossiers, la communication avec les clients et la gestion des échéances importantes.

L’application permet :

✅ Gestion centralisée des dossiers juridiques  
✅ Suivi des échéances, audiences, appels, pourvois et délais procéduraux  
✅ Gestion des utilisateurs avec rôles et permissions  
✅ Authentification sécurisée avec JWT et RBAC  
✅ Gestion des documents liés aux dossiers  
✅ Agenda professionnel du cabinet  
✅ Rappels automatiques pour éviter les oublis  
✅ Collaboration interne avec tâches affectées  
✅ Notifications client avec historique des messages  
✅ Suivi des consultations, paiements et reçus  
✅ Tableaux de bord modernes et intelligents  
✅ Traçabilité des actions importantes  

---

## 🏗️ Architecture générale

Le projet est composé de deux parties principales :

```text
SysJuri-Backend   → API REST développée avec Spring Boot
SysJuri-Frontend  → Interface utilisateur développée avec Angular

Le frontend Angular communique avec le backend Spring Boot via des API REST sécurisées.

Utilisateur
    ↓
Interface Angular
    ↓
Services Angular HTTP
    ↓
API REST Spring Boot
    ↓
Base de données PostgreSQL
🛠️ Technologies utilisées
Backend
Java
Spring Boot
Spring Security
JWT
Spring Data JPA
Hibernate
PostgreSQL
Maven
Lombok
REST API
Frontend
Angular
TypeScript
TailwindCSS
HTML
CSS
RxJS
Angular Router
HttpClient
Guards Angular
Services Angular
Base de données
PostgreSQL
Outils
Git
GitHub
VS Code
Postman
Maven
npm
pgAdmin / PostgreSQL
🔐 Sécurité

SysJuri utilise une sécurité basée sur JWT et RBAC.

Fonctionnement
L’utilisateur se connecte avec son email et son mot de passe.
Le backend vérifie les informations.
Si les informations sont correctes, un token JWT est généré.
Le frontend stocke ce token.
Chaque requête sécurisée contient le token.
Le backend vérifie le token avant d’autoriser l’accès.
👥 Rôles utilisateurs

L’application utilise plusieurs rôles :

ADMIN
AVOCAT
ASSISTANTE_TRIBUNAL
ASSISTANTE_BUREAU
Description des rôles
Rôle	Description
ADMIN	Gère les utilisateurs, les rôles, la maintenance et l’administration du système
AVOCAT	Gère les dossiers, audiences, délais, documents, consultations et tâches
ASSISTANTE_TRIBUNAL	Suit les audiences, délais et dossiers liés au tribunal
ASSISTANTE_BUREAU	Aide à la gestion des dossiers, documents, notifications et tâches internes.
🚀 Fonctionnalités principales
🟦 Sprint 1 - Sécurité, authentification et utilisateurs

Ce sprint met en place la base sécurisée de l’application.

Fonctionnalités

✅ Authentification utilisateur
✅ Inscription utilisateur
✅ Connexion sécurisée avec JWT
✅ Configuration Spring Security
✅ Gestion des rôles et permissions RBAC
✅ Protection des routes Angular
✅ Protection des endpoints backend
✅ Gestion des utilisateurs par l’administrateur
✅ Activation et désactivation d’un utilisateur
✅ Bannissement et débannissement d’un utilisateur
✅ Consultation du profil utilisateur
✅ Modification du profil
✅ Changement du mot de passe
✅ Recherche et filtrage des utilisateurs

Objectif

Garantir un accès sécurisé à l’application et contrôler les droits selon le rôle de chaque utilisateur.

🟩 Sprint 2 - Gestion des dossiers

Ce sprint permet de gérer les dossiers juridiques du cabinet.

Fonctionnalités

✅ Création d’un dossier juridique
✅ Modification d’un dossier
✅ Suppression d’un dossier
✅ Consultation détaillée d’un dossier
✅ Affichage du portefeuille des dossiers
✅ Recherche intelligente des dossiers
✅ Recherche par référence
✅ Recherche par titre
✅ Filtrage par statut
✅ Filtrage par demandeur
✅ Filtrage par défendeur
✅ Filtrage par juridiction
✅ Tri croissant ou décroissant
✅ Réinitialisation des filtres
✅ Tableau de bord des dossiers
✅ Compteurs : total, actifs, à surveiller, bloqués
✅ Détection automatique de stagnation
✅ Score santé dossier
✅ Analyse qualité dossier
✅ Historique des actions
✅ Export PDF
✅ Export Excel

Gestion documentaire

✅ Ajout d’un document dans un dossier
✅ Consultation de la liste des documents
✅ Téléchargement d’un document
✅ Suppression d’un document
✅ Affichage du nom, type, taille et date d’ajout du document
✅ Traçabilité de l’utilisateur qui a ajouté le document

Objectif

Centraliser toutes les informations liées aux affaires juridiques et améliorer le suivi des dossiers.

🟨 Sprint 3 - Agenda, délais et rappels

Ce sprint permet de suivre les événements du cabinet et les échéances juridiques importantes.

📅 Agenda

✅ Création d’un événement agenda
✅ Gestion des audiences
✅ Gestion des rendez-vous
✅ Gestion des réunions
✅ Saisie du titre de l’événement
✅ Choix du type d’événement
✅ Date et heure de début
✅ Date et heure de fin
✅ Lieu
✅ Numéro d’audience
✅ Association à un dossier
✅ Priorité de l’événement
✅ Description
✅ Rappel avant événement
✅ Affichage des événements d’aujourd’hui
✅ Affichage des événements de la semaine

⏳ Délais procéduraux

✅ Création d’un délai procédural
✅ Association du délai à un dossier
✅ Type de délai : appel, cassation, conclusions, signification, dépôt de pièces
✅ Date d’échéance
✅ Priorité du délai
✅ Référence légale
✅ Rappel manuel
✅ Rappel périodique automatique
✅ Description du délai
✅ Affichage des délais d’aujourd’hui
✅ Affichage des délais de la semaine
✅ Affichage des délais en retard
✅ Badge retard
✅ Priorisation des délais critiques

🔔 Rappels automatiques

✅ Génération automatique des rappels
✅ Compteur des rappels actifs
✅ Notification visuelle
✅ Marquer un rappel comme vu
✅ Masquer un rappel
✅ Réinitialiser les rappels masqués
✅ Anti-doublon des rappels
✅ Actualisation du tableau de bord

Objectif

Réduire le risque d’oubli des audiences, rendez-vous et échéances juridiques.

🟪 Sprint 4 - Collaboration et communication

Ce sprint regroupe les fonctionnalités collaboratives du cabinet.

✅ Module 1 - Tâches internes

✅ Collaboration Command Center
✅ Création d’une tâche interne
✅ Titre de la tâche
✅ Priorité
✅ Statut
✅ Affectation à un utilisateur
✅ Association à un dossier
✅ Date limite
✅ Description détaillée
✅ Vue Kanban
✅ Vue Liste
✅ Recherche par titre, dossier ou assigné
✅ Filtrage par statut
✅ Filtrage par priorité
✅ Effacer les filtres
✅ Focus urgence
✅ Détection des tâches en retard
✅ Lecture intelligente des tâches
✅ Synchronisation des tâches
✅ Retour au dashboard

Objectif

Améliorer la collaboration interne du cabinet et suivre l’avancement du travail.

📩 Module 2 - Notifications client

✅ Client Communication Hub
✅ Création d’une notification client
✅ Association à un dossier
✅ Nom du client
✅ Email du client
✅ Sujet
✅ Message
✅ Aperçu intelligent avant envoi
✅ Prévisualisation du destinataire
✅ Prévisualisation du sujet
✅ Prévisualisation du message
✅ Recommandation de rédaction
✅ Envoi sécurisé
✅ Historique des messages
✅ Recherche par destinataire ou sujet
✅ Filtrage par statut
✅ Journal client
✅ Rafraîchissement du hub

Objectif

Assurer une communication claire, structurée et traçable avec les clients.

💼 Module 3 - Consultations et paiements

✅ Consultation & Billing Desk
✅ Résumé financier instantané
✅ Nombre total de consultations
✅ Nombre de consultations payées
✅ Nombre de consultations non payées
✅ Total global
✅ Encaissements
✅ Montants à relancer
✅ Activité du mois
✅ Nouvelle consultation
✅ Nom du client
✅ Email du client
✅ Montant
✅ Date de consultation
✅ Méthode de paiement
✅ Association optionnelle à un dossier
✅ Notes
✅ Consultation déjà payée
✅ Enregistrement de consultation
✅ Génération d’un reçu
✅ Aperçu du reçu sélectionné
✅ Relances prioritaires
✅ Historique des consultations
✅ Recherche par client, email, reçu ou note
✅ Filtrage par paiement
✅ Filtrage par risque
✅ Tri par date

Objectif

Suivre les consultations payantes, formaliser les paiements et identifier les relances prioritaires.
🎨 Interface utilisateur

L’interface SysJuri est moderne, claire et professionnelle.

Elle contient :

✅ Sidebar sombre
✅ Tableaux de bord par module
✅ Cartes statistiques
✅ Badges colorés
✅ Formulaires modernes
✅ Boutons arrondis
✅ Tableaux clairs
✅ Vue Kanban
✅ Vue Liste
✅ Messages lorsque les listes sont vides
✅ Navigation rapide entre les modules
✅ Design responsive
📌 Product Backlog

Le projet est organisé en quatre sprints :

Sprint	Module
Sprint 1	Sécurité, authentification et utilisateurs
Sprint 2	Gestion des dossiers
Sprint 3	Agenda, délais et rappels
Sprint 4	Collaboration et communication
🎯 Objectif final

SysJuri vise à fournir une solution complète pour :

✅ Organiser le travail du cabinet juridique
✅ Sécuriser l’accès aux données
✅ Centraliser les dossiers et documents
✅ Suivre les audiences et échéances
✅ Réduire les oublis grâce aux rappels
✅ Améliorer la collaboration interne
✅ Assurer la traçabilité des communications client
✅ Suivre les consultations et paiements
