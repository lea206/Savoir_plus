-- =============================================================================
-- Module : lecture — données de démonstration (Lot 4/7)
-- =============================================================================

INSERT INTO progression (
    utilisateur_id, lecon_id, derniere_position, terminee, date_maj,
    temps_visionne, qualite_choisie, appareil
) VALUES
    (2, 1, 420, FALSE, '2026-12-22T18:45:00Z', 460, 'Q480P', 'Android Chrome'),
    (3, 1, 950, TRUE,  '2026-12-20T15:10:00Z', 980, 'Q720P', 'PC Windows Chrome'),
    (3, 2, 300, FALSE, '2026-12-23T07:55:00Z', 310, 'Q360P', 'Android Firefox')
ON CONFLICT (utilisateur_id, lecon_id) DO NOTHING;

INSERT INTO j_aime (utilisateur_id, lecon_id, date_jaime) VALUES
    (2, 1, '2026-12-22T18:40:00Z'),
    (3, 1, '2026-12-20T15:12:00Z'),
    (3, 2, '2026-12-23T07:52:00Z'),
    (4, 5, '2026-12-21T16:25:00Z')
ON CONFLICT (utilisateur_id, lecon_id) DO NOTHING;

INSERT INTO commentaire (id, texte, date_commentaire, statut, utilisateur_id, lecon_id) VALUES
    (1, 'Explication très claire sur les formes indéterminées, merci monsieur !', '2026-12-20T15:20:00Z', 'PUBLIE',     3, 1),
    (2, 'À 6:40 je pense qu''il manque un signe moins au dénominateur.',          '2026-12-22T18:50:00Z', 'PUBLIE',     2, 1),
    (3, 'Bien vu Paul ! Le signe moins sera précisé dans la fiche PDF corrigée.','2026-12-23T08:10:00Z', 'PUBLIE',     1, 1),
    (4, 'Super cours sur les équations du premier degré pour préparer le BEPC.', '2026-12-21T16:30:00Z', 'EN_ATTENTE', 4, 5)
ON CONFLICT (id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('commentaire', 'id'), COALESCE((SELECT MAX(id) FROM commentaire), 1), TRUE);
