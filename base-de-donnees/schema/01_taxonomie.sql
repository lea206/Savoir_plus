-- Module taxonomie
-- À exécuter après : aucune
-- Les colonnes sont indicatives (cahier des charges v1.2 et maquettes).

-- Table systeme_educatif
--   id, nom
-- À faire : CREATE TABLE systeme_educatif (...);

-- Table cycle
--   id, nom, ordre, systeme_educatif_id
-- À faire : CREATE TABLE cycle (...);

-- Table classe
--   id, nom, serie, ordre, cycle_id
-- À faire : CREATE TABLE classe (...);

-- Table matiere
--   id, nom, symbole, couleur, classe_id (une matière appartient à une seule classe)
-- À faire : CREATE TABLE matiere (...);

-- Table chapitre
--   id, titre, ordre, matiere_id
-- À faire : CREATE TABLE chapitre (...);
