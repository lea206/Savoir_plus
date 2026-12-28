// Module accueil : appels à l'API.
// Route à venir : GET /api/accueil (tableau de bord de l'élève).
import { api } from '@/src/socle/api/client';
import type { Vitrine } from './types';

export const lireVitrine = () => api.get<Vitrine>('/vitrine');
