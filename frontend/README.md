# Savoir+ : front-end

React, TypeScript, Vite et Tailwind CSS.

## Démarrer

```bash
npm install
npm run dev
```

- `npm run build` : compile la version de production
- `npm run lint` : vérifie les types

## Organisation

- `src/App.tsx` : assemble les routes des modules (à ne pas modifier pour ajouter une page)
- `src/socle/` : parties communes (mise en page, composants partagés, client API, session)
- `src/modules/<module>/` : `pages/`, `composants/`, `api.ts`, `types.ts` et `routes.tsx`

## Utiliser le socle

**Voir ses pages sans connexion :** copier `.env.example` en `.env`, mettre `VITE_SESSION_DEMO=eleve` ou `admin`, puis relancer `npm run dev`. Cela ne marche qu'en développement. Si une vraie session est déjà ouverte, se déconnecter d'abord.

**Écrire une page :** remplacer `<PageAFaire />` par le contenu. Le menu, l'en-tête et la balise `<main>` sont déjà fournis. Reprendre les classes des maquettes : `btn btn-primary`, `card`, `field`, `input`, `badge`, `table`, `grid grid-2`...

**Appeler l'API,** dans le fichier `api.ts` du module :

```ts
import { api } from '@/src/socle/api/client';

export const listerCycles = (systemeId: number) => api.get<Cycle[]>('/admin/taxonomie/cycles', { systemeId });
```

En cas d'échec, l'appel lance une `ErreurApi` avec `message`, `statut` et `champs` (un message par champ de formulaire).

**Autres éléments :**

- `useSession()` : utilisateur connecté, ou `null`
- `<CarteLecon lecon={lecon} />` : carte d'une leçon, avec `ligne` pour la version compacte
- `<FilAriane elements={[...]} />` : fil d'Ariane

**Côté back-end :** lancer `ErreurMetier.introuvable("Leçon introuvable")` (ou `invalide`, `interdit`, `conflit`) depuis un service. `DossierMedias` donne les dossiers des vidéos, miniatures et fichiers joints.

## Modules et écrans des maquettes

| Module | Écrans |
|---|---|
| socle | 21, 37, 38 |
| auth | 02, 03, 04, 05 |
| accueil | 01, 06 |
| catalogue | 07, 08, 09, 10, 11, 12 |
| lecture | 13, 14 |
| recherche-liste | 15, 16 |
| abonnements | 18, 19, 20, 34 |
| utilisateurs | 17, 24, 25, 36 |
| taxonomie | 26, 27, 28, 29, 30 |
| gestion-lecons | 31, 32, 33 |
| pilotage | 22, 23, 35 |
