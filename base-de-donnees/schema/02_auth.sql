-- Module auth
-- À exécuter après : 01_taxonomie
-- Les colonnes sont indicatives (cahier des charges v1.2 et maquettes).

-- Table utilisateur
--   id, nom, prenom, courriel (unique), telephone, mot_de_passe (haché), role, actif, date_inscription, classe_id (vide pour un administrateur)
-- À faire : CREATE TABLE utilisateur (...);

-- Table jeton_reinitialisation
--   id, jeton, date_expiration, utilise, utilisateur_id (facultatif)
-- À faire : CREATE TABLE jeton_reinitialisation (...);
