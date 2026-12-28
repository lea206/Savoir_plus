-- =============================================================================
-- Module : recherche-liste — données de démonstration (Lot 5/7)
-- =============================================================================

INSERT INTO a_regarder_plus_tard (utilisateur_id, lecon_id, date_ajout) VALUES
    (2, 3, '2026-12-22T19:00:00Z'),
    (3, 4, '2026-12-23T07:58:00Z'),
    (4, 1, '2026-12-21T16:40:00Z')
ON CONFLICT (utilisateur_id, lecon_id) DO NOTHING;
