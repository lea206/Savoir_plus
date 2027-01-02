// Module recherche-liste : appels à l'API. Utiliser le client commun de src/socle/api/client.ts.
// Routes prévues :
//   GET /api/recherche
//   GET, POST, DELETE /api/plus-tard
//   GET /api/historique
// export {};

import { api } from '@/src/socle/api/client';
import type { LeconVue, PlusTardLecon } from './types';
import type { Criteres, FiltreChapitre, ReponseRecherche } from './types';

export const rechercherLecons = (c: Criteres) =>
  api.get<ReponseRecherche>('/recherche', {
    q: c.q,
    matiere: c.matiere,
    chapitre: c.chapitre,
    page: c.page,
    taille: 12,
  });

export const listerFiltres = () => api.get<FiltreChapitre[]>('/recherche/filtres');

export const listerPlusTard = () => api.get<PlusTardLecon[]>('/plus-tard');
export const ajouterPlusTard = (leconId: number) => api.post<void>(`/plus-tard/${leconId}`);
export const listerHistorique = () => api.get<LeconVue[]>('/historique');
export const retirerPlusTard = (leconId: number) => api.delete(`/plus-tard/${leconId}`);