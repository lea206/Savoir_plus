// Module auth : appels à l'API. Utiliser le client commun de src/socle/api/client.ts.
import { api } from '@/src/socle/api/client';
import type {   Chiffres,
                ClasseInscription,
                ConnexionDemande,
                InscriptionDemande, 
                MotDePasseOublieDemande,
                ReinitialisationDemande, 
                ReponseSession } from './types';

export const seConnecter = (demande: ConnexionDemande) =>
  api.post<ReponseSession>('/auth/connexion', demande);

export const sInscrire = (demande: InscriptionDemande) =>
  api.post<ReponseSession>('/auth/inscription', demande);

export const lireClasses = () => api.get<ClasseInscription[]>('/auth/classes');

export const lireChiffres = () => api.get<Chiffres>('/vitrine');

export const motDePasseOublie = (demande: MotDePasseOublieDemande) =>
  api.post<void>('/auth/mot-de-passe-oublie', demande);

export const reinitialiserMotDePasse = (demande: ReinitialisationDemande) =>
  api.post<void>('/auth/reinitialisation', demande);
