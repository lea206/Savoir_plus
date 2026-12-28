-- =============================================================================
-- Module : abonnements — données de démonstration (Lot 6/7)
-- =============================================================================

INSERT INTO formule (id, nom, prix, duree_mois, avantages, active) VALUES
    (1, 'Mensuel',     1500,  1, ARRAY['Accès illimité aux leçons réservées', 'Téléchargement des fiches PDF'], TRUE),
    (2, 'Trimestriel', 4000,  3, ARRAY['Accès illimité aux leçons réservées', 'Téléchargement des fiches PDF', 'Économie de 500 FCFA'], TRUE),
    (3, 'Annuel',     12000, 12, ARRAY['Accès illimité toute l''année', 'Téléchargement des fiches PDF', 'Économie de 6 000 FCFA'], TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO abonnement (id, montant, date_debut, date_fin, statut, renouvellement_auto, formule_id, utilisateur_id) VALUES
    (1, 4000, '2026-12-01', '2027-03-01', 'ACTIF',      FALSE, 2, 3),
    (2, 1500, '2026-12-23', '2027-01-23', 'EN_ATTENTE', TRUE,  1, 2)
ON CONFLICT (id) DO NOTHING;

INSERT INTO paiement (id, montant, date_paiement, operateur, numero_mobile_money, reference, statut, abonnement_id) VALUES
    (1, 4000, '2026-12-01T10:15:00Z', 'ORANGE_MONEY', '+237690000003', 'SIM-OM-20261201-0001',   'REUSSI', 1),
    (2, 1500, '2026-12-23T09:05:00Z', 'MTN_MOMO',     '+237670000002', 'SIM-MOMO-20261223-0002', 'ECHOUE', 2)
ON CONFLICT (id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('formule', 'id'),    COALESCE((SELECT MAX(id) FROM formule), 1), TRUE);
SELECT setval(pg_get_serial_sequence('abonnement', 'id'), COALESCE((SELECT MAX(id) FROM abonnement), 1), TRUE);
SELECT setval(pg_get_serial_sequence('paiement', 'id'),   COALESCE((SELECT MAX(id) FROM paiement), 1), TRUE);
