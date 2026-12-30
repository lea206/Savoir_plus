// Module accueil : appels à l'API.
import { api } from '@/src/socle/api/client';
import type { TableauDeBord, Vitrine } from './types';

export const lireVitrine = () => api.get<Vitrine>('/vitrine');
export const lireTableauDeBord = () => api.get<TableauDeBord>('/accueil');
