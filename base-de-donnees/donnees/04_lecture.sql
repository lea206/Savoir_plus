-- Module lecture (Mvesso-André) : données de démonstration
-- À exécuter après tous les scripts de schema/ et après 02_auth et 03_gestion_lecons.
-- Suppose l'existence d'au moins un élève (id = 2) et de leçons publiées (ids 1 à 5).

INSERT INTO progression (utilisateur_id, lecon_id, derniere_position, terminee, date_maj)
VALUES
    (2, 1, 820, TRUE,  NOW() - INTERVAL '3 days'),
    (2, 2, 995, TRUE,  NOW() - INTERVAL '2 days'),
    (2, 3, 343, FALSE, NOW() - INTERVAL '2 hours')
ON CONFLICT (utilisateur_id, lecon_id) DO NOTHING;

INSERT INTO j_aime (utilisateur_id, lecon_id, date_jaime)
VALUES
    (2, 1, NOW() - INTERVAL '3 days'),
    (2, 3, NOW() - INTERVAL '1 hour')
ON CONFLICT (utilisateur_id, lecon_id) DO NOTHING;

INSERT INTO commentaire (texte, date_commentaire, masque, utilisateur_id, lecon_id)
VALUES
    ('Explication très claire sur les formes indéterminées, merci beaucoup !', NOW() - INTERVAL '2 days', FALSE, 2, 1),
    ('À 6 min 40, est-ce que le prolongement par continuité marche aussi si la limite est infinie ?', NOW() - INTERVAL '1 day', FALSE, 2, 3),
    ('J''ai enfin compris le théorème des valeurs intermédiaires grâce à cet exercice.', NOW() - INTERVAL '4 hours', FALSE, 2, 3);
