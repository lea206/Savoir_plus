-- Module lecture
-- À exécuter après : 02_auth, 03_gestion_lecons
-- Les colonnes sont indicatives (cahier des charges v1.2 et maquettes).

-- Table progression
--   utilisateur_id, lecon_id (couple unique), derniere_position, terminee, date_maj
-- À faire : CREATE TABLE progression (...);

-- Table j_aime
--   utilisateur_id, lecon_id (couple unique), date_jaime
-- À faire : CREATE TABLE j_aime (...);

-- Table commentaire
--   id, texte (500 caractères au plus), date_commentaire, masque, utilisateur_id, lecon_id
-- À faire : CREATE TABLE commentaire (...);

-- Table signalement
--   id, motif, date_signalement, traite, commentaire_id, utilisateur_id
-- À faire : CREATE TABLE signalement (...);
