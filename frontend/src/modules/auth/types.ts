// Module auth : types TypeScript des données échangées avec l'API.
import type { Session } from '@/src/socle/session/session';

//POST connexion
export type ConnexionDemande = {
    courriel: string;
    motDePasse: string;
};

//POST inscription
export type InscriptionDemande = {
    courriel: string;
    motDePasse: string;
    nom: string;
    prenom: string;
    classeId: number;
};

//POST mot de passe oublié
export type MotDePasseOublieDemande = {
    courriel: string;
};

//POST réinitialisation mot de passe
export type ReinitialisationDemande = {
    jeton: string;
    motDePasse: string;
};

//Réponse de connexion et inscription
export type ReponseSession = Session;
