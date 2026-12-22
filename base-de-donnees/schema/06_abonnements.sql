-- Module abonnements
-- À exécuter après : 02_auth
-- Les colonnes sont indicatives (cahier des charges v1.2 et maquettes).

-- Table formule
--   id, nom, prix, duree_mois, avantages, active
-- À faire : CREATE TABLE formule (...);

-- Table abonnement
--   id, montant, date_debut, date_fin, statut, formule_id, utilisateur_id
-- À faire : CREATE TABLE abonnement (...);

-- Table paiement
--   id, montant, date_paiement, operateur, numero_mobile_money, reference, statut, abonnement_id
-- À faire : CREATE TABLE paiement (...);
