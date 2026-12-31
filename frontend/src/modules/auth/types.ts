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
    telephone?: string;
    classeId: number;
};

//GET classes : liste publique pour l'inscription
export type ClasseInscription = {
    id: number;
    nom: string;
    cycleId: number;
    cycle: string;
    systemeId: number;
    systeme: string;
};

//GET vitrine : chiffres affichés à côté du formulaire
export type Chiffres = {
    nombreLecons: number;
    nombreClasses: number;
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
