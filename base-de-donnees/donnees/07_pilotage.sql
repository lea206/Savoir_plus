-- =============================================================================
-- Module : pilotage — données de démonstration (Lot 7/7)
-- =============================================================================

INSERT INTO signalement (id, motif, date_signalement, traite, commentaire_id, utilisateur_id) VALUES
    (1, 'ERREUR_SIGNALEE', '2026-12-22T19:10:00Z', FALSE, 2, 3)
ON CONFLICT (id) DO NOTHING;

INSERT INTO historique_modification (id, date_modification, description, lecon_id, admin_id) VALUES
    (1, '2026-12-03T10:00:00Z', 'Publication initiale de la leçon Limites et continuité.', 1, 1),
    (2, '2026-12-05T10:00:00Z', 'Publication de la leçon Dérivées et études de fonctions (réservée abonnés).', 2, 1)
ON CONFLICT (id) DO NOTHING;

-- Ligne unique singleton (id = 1)
INSERT INTO parametres_plateforme (
    id, langue_defaut, theme_defaut, qualite_video_defaut,
    inscriptions_ouvertes, seuil_signalements,
    bloquer_liens_externes, filtrer_numeros, valider_avant_publication
) VALUES (
    1, 'FRANCAIS', 'CLAIR', 'Q480P',
    TRUE, 3,
    TRUE, TRUE, FALSE
)
ON CONFLICT (id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('signalement', 'id'),             COALESCE((SELECT MAX(id) FROM signalement), 1), TRUE);
SELECT setval(pg_get_serial_sequence('historique_modification', 'id'), COALESCE((SELECT MAX(id) FROM historique_modification), 1), TRUE);
