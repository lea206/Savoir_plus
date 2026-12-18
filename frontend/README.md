# Savoir+

Plateforme de streaming éducatif pensée pour les élèves du **système éducatif camerounais** (sections **Francophone** et **Anglophone**), permettant d'accéder aux leçons vidéo classées par chapitre, de reprendre la lecture automatiquement et de suivre sa progression sur mobile, tablette et ordinateur.

---

## Fonctionnalités principales

### 1. Site Vitrine & Identité adaptative
- **Section Hero plein écran** avec barre de navigation intégrée (transparente en haut de page, encadrée au défilement).
- **Thématisation saisonnière automatique (Cameroun · `Africa/Douala`)** :
  - **Noël (`1er décembre – 3 janvier`)** : illustration festive dédiée et accentuation bleu royal.
  - **Fête de la Jeunesse (`9 – 13 février`)** : illustration nationale camerounaise et accentuation vert émeraude.
  - **Saint-Valentin (`14 février`)** : illustration du 8 mars avec filtre couleur rose et accentuation rose.
  - **Journée de la Femme (`8 mars`)** : illustration dédiée et accentuation violette.
  - **Reste de l'année** : illustration standard et accentuation bleu cobalt (`#2563EB`).
- **Carrousel Coverflow 3D interactif** (« Conçu pour réviser vite et sans gaspillage ») piloté en temps réel par le mouvement de la souris et le glissement tactile au doigt.
- **Aperçu du catalogue & formules** : cours gratuits en **6e** et **5e**, et déblocage des autres classes par abonnement simulé **MTN MoMo / Orange Money**.

### 2. Programme camerounais complet (14 classes)
- **Section Francophone** :
  - *Premier cycle* : `6e`, `5e` *(gratuites)*, `4e`, `3e`
  - *Second cycle* : `2nde`, `1ère`, `Terminale`
- **Section Anglophone** :
  - *First Cycle* : `Form 1`, `Form 2`, `Form 3`, `Form 4`, `Form 5`
  - *Second Cycle* : `Lower Sixth`, `Upper Sixth`

### 3. Espace Élève personnalisé & Mobile-first
- **Adaptation stricte au compte** : après connexion ou modification du profil (`Système → Cycle → Classe`), tout l'espace élève (accueil, catalogue, recherche, historique, progression, suggestions) s'adapte exclusivement à la classe choisie.
- **Accueil avec recherche & filtre avancé intégrés** : barre de recherche temps réel + bouton **Filtres** (matière, chapitre, accès gratuit/abonné, avancement, tri).
- **Catalogue guidé** par fil d'Ariane (`Matière → Chapitre → Leçon`).
- **Lecteur vidéo HTML5 léger** :
  - Reprise automatique de la lecture à la seconde enregistrée.
  - Sauvegarde automatique toutes les 10 secondes et validation du chapitre à 90 %.
  - Mentions « J'aime », liste « À regarder plus tard » et commentaires modérables par l'auteur.
- **Navigation native mobile/tablette** : barre de navigation inférieure à 4 onglets (*Accueil*, *Catalogue*, *Progrès*, *Profil*) et en-tête compact.

### 4. Bilingue, Thème Clair/Sombre & Pages 404
- **Mode bilingue complet (`FR / EN`)** intégré dans les barres de navigation et en-têtes.
- **Thème Clair / Sombre** avec transition fluide animée.
- **Authentification JWT en mémoire** (aucun compte de démonstration pré-enregistré, gestion propre des expirations de session).
- **Page 404 dédiée** illustrée pour les routes inexistantes et leçons introuvables.

---

## Architecture du projet

Les composants sont organisés par page afin de faciliter la maintenance :

```text
.
├── server.ts                    # Serveur Express + API REST + Vite middleware (port 3000)
├── server/
│   └── store.ts                 # Stockage JSON local (data/db.json) & programme initial
├── public/assets/aistudio/      # Illustrations Hero, Auth, 404 et ressources statiques
└── src/
    ├── App.tsx                  # Routeur principal SPA et garde d'authentification
    ├── index.css                # Tailwind CSS v4 + variables de thèmes saisonniers
    ├── types.ts                 # Types TypeScript partagés client/serveur
    ├── theme/
    │   └── cameroonSeasons.ts   # Détection des périodes festives au Cameroun
    ├── i18n/
    │   └── translations.ts      # Dictionnaire bilingue FR / EN
    ├── context/
    │   ├── AuthContext.tsx      # Session JWT en mémoire & client apiFetch
    │   ├── LanguageContext.tsx  # Gestion de la langue (FR / EN)
    │   └── ThemeContext.tsx     # Gestion Clair/Sombre + saison camerounaise active
    ├── pages/
    │   ├── VitrinePage.tsx
    │   ├── AuthPage.tsx
    │   ├── StudentWorkspacePage.tsx
    │   ├── LessonPlayerPage.tsx
    │   └── NotFoundPage.tsx
    └── components/
        ├── shared/              # LessonCard, ThemeToggle, LanguageToggle, SkeletonBlock
        ├── vitrine/             # VitrineNavbar, VitrineHero, VitrineCatalogPreview, VitrineMethodBento, VitrinePlans
        ├── auth/                # AuthLoginForm, AuthRegisterForm, AuthSkeleton
        ├── workspace/           # Header, Sidebar, BottomDock, Home, Catalog, WatchLater, Progress, Profile
        ├── player/              # VideoPlayerStage, LessonComments, PlayerSkeleton
        └── not-found/           # NotFoundView
```

---

## Démarrage en local

### Prérequis
- **Node.js** (v20+ recommandé)
- **npm**

### Installation & lancement

```bash
# 1. Installer les dépendances
npm install

# 2. Démarrer l'application en développement (Express + Vite sur le port 3000)
npm run dev
```

L'application est ensuite accessible sur `http://localhost:3000`.

### Scripts utiles

| Commande | Description |
| --- | --- |
| `npm run dev` | Lance le serveur Express et Vite en mode développement |
| `npm run build` | Compile le bundle frontend de production (`dist/`) |
| `npm run lint` | Vérifie le typage TypeScript (`tsc --noEmit`) |
| `npm start` | Démarre le serveur applicatif |

---

## Endpoints API principaux

| Méthode | Route | Description |
| --- | --- | --- |
| `GET` | `/api/vitrine` | Taxonomie, aperçu du catalogue et formules pour la page vitrine |
| `POST` | `/api/auth/inscription` | Création d'un compte élève (Système, Cycle, Classe) |
| `POST` | `/api/auth/connexion` | Connexion élève et émission du jeton JWT |
| `GET` | `/api/accueil` | Données d'accueil filtrées sur la classe de l'élève |
| `GET` | `/api/catalogue/lecons` | Catalogue paginé filtré par matière et chapitre (classe de l'élève) |
| `GET` | `/api/recherche` | Recherche & filtres avancés (mot-clé, matière, chapitre, accès, progression, tri) |
| `GET` | `/api/lecons/:id` | Détail d'une leçon, commentaires et suggestions de la classe |
| `PUT` | `/api/lecons/:id/progression` | Sauvegarde de la position vidéo et validation à 90 % |
| `PUT` | `/api/profil` | Mise à jour du profil et réadaptation dynamique de la classe/cycle |
| `GET/POST/PATCH` | `/api/abonnements` | Gestion des abonnements Mobile Money simulés |
