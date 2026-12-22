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
