-- =============================================================================
-- Module : taxonomie — données de démonstration (Lot 1/7)
-- À exécuter après tous les scripts de schema/, dans l'ordre 01 -> 07.
-- =============================================================================

INSERT INTO systeme_educatif (id, code, nom, langue, actif) VALUES
    (1, 'FR', 'Francophone', 'FRANCAIS', TRUE),
    (2, 'EN', 'Anglophone',  'ANGLAIS',  TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO cycle (id, nom, ordre, actif, systeme_educatif_id) VALUES
    (1, 'Premier cycle', 1, TRUE, 1),
    (2, 'Second cycle',  2, TRUE, 1),
    (3, 'First Cycle',   1, TRUE, 2),
    (4, 'Second Cycle',  2, TRUE, 2)
ON CONFLICT (id) DO NOTHING;

INSERT INTO classe (id, nom, serie, ordre, cycle_id) VALUES
    (1, '3e',          NULL,      1, 1),
    (2, 'Première',    'Série C', 1, 2),
    (3, 'Terminale',   'Série C', 2, 2),
    (4, 'Terminale',   'Série D', 3, 2),
    (5, 'Form 5',      NULL,      1, 3),
    (6, 'Upper Sixth', 'Science', 1, 4)
ON CONFLICT (id) DO NOTHING;

INSERT INTO matiere (id, nom, symbole, couleur) VALUES
    (1, 'Mathématiques',   '∫',  '#2563EB'),
    (2, 'Physique-Chimie', 'λ',  '#7C3AED'),
    (3, 'SVT',             'bio','#059669'),
    (4, 'Français',        'Aa', '#D97706'),
    (5, 'Mathematics',     '∑',  '#1D4ED8')
ON CONFLICT (id) DO NOTHING;

-- Liaison N-N : une même matière (ex. Mathématiques) est enseignée dans plusieurs classes
INSERT INTO classe_matiere (classe_id, matiere_id) VALUES
    (1, 1), (1, 2), (1, 3), (1, 4),
    (2, 1), (2, 2),
    (3, 1), (3, 2), (3, 4),
    (4, 1), (4, 2), (4, 3),
    (5, 5),
    (6, 5)
ON CONFLICT (classe_id, matiere_id) DO NOTHING;

-- Chaque couple (classe_id, matiere_id) existe bien dans classe_matiere
INSERT INTO chapitre (id, titre, ordre, statut, classe_id, matiere_id) VALUES
    (1, 'Calcul algébrique',              1, 'PUBLIE',    1, 1),
    (2, 'Fonctions numériques',           1, 'PUBLIE',    3, 1),
    (3, 'Intégrales et primitives',       2, 'PUBLIE',    3, 1),
    (4, 'Circuits électriques RLC',       1, 'PUBLIE',    3, 2),
    (5, 'Mécanique du point',             2, 'BROUILLON', 3, 2),
    (6, 'Génétique et hérédité',          1, 'PUBLIE',    4, 3),
    (7, 'Quadratic Equations',            1, 'PUBLIE',    5, 5)
ON CONFLICT (id) DO NOTHING;

-- Recalage des séquences BIGSERIAL après les INSERT avec id explicites
SELECT setval(pg_get_serial_sequence('systeme_educatif', 'id'), COALESCE((SELECT MAX(id) FROM systeme_educatif), 1), TRUE);
SELECT setval(pg_get_serial_sequence('cycle', 'id'),            COALESCE((SELECT MAX(id) FROM cycle), 1), TRUE);
SELECT setval(pg_get_serial_sequence('classe', 'id'),           COALESCE((SELECT MAX(id) FROM classe), 1), TRUE);
SELECT setval(pg_get_serial_sequence('matiere', 'id'),          COALESCE((SELECT MAX(id) FROM matiere), 1), TRUE);
SELECT setval(pg_get_serial_sequence('chapitre', 'id'),         COALESCE((SELECT MAX(id) FROM chapitre), 1), TRUE);
