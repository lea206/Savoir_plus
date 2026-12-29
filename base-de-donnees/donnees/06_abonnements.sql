-- =============================================================================
-- Module : abonnements — données de démonstration (Lot 6/7)
-- Cible  : 3 formules, 18 abonnements, 19 paiements
-- =============================================================================

INSERT INTO formule (id, nom, prix, duree_mois, avantages, active) VALUES
    (1, 'Mensuel',     1500,  1, ARRAY['Accès illimité aux leçons réservées', 'Téléchargement des fiches PDF'], TRUE),
    (2, 'Trimestriel', 4000,  3, ARRAY['Accès illimité aux leçons réservées', 'Téléchargement des fiches PDF', 'Économie de 500 FCFA'], TRUE),
    (3, 'Annuel',     12000, 12, ARRAY['Accès illimité toute l''année', 'Téléchargement des fiches PDF', 'Économie de 6 000 FCFA'], TRUE)
ON CONFLICT (id) DO NOTHING;

WITH users AS (
    SELECT id, row_number() OVER (ORDER BY id) AS rn, count(*) OVER () AS cnt
    FROM utilisateur
),
plan(id, statut, formule_id, jours_offset, auto_renouv) AS (VALUES
    ( 1, 'ACTIF',      2, -30, FALSE),
    ( 2, 'ACTIF',      1, -10, TRUE),
    ( 3, 'ACTIF',      3, -60, FALSE),
    ( 4, 'ACTIF',      1,  -5, FALSE),
    ( 5, 'ACTIF',      2, -20, TRUE),
    ( 6, 'ACTIF',      3, -90, TRUE),
    ( 7, 'ACTIF',      1, -15, FALSE),
    ( 8, 'ACTIF',      2, -40, FALSE),
    ( 9, 'ACTIF',      3, -45, TRUE),
    (10, 'ACTIF',      1,  -1, FALSE),
    (11, 'EXPIRE',     1, -60, FALSE),
    (12, 'EXPIRE',     2, -120, FALSE),
    (13, 'EXPIRE',     3, -400, FALSE),
    (14, 'RESILIE',    2, -30, TRUE),
    (15, 'RESILIE',    3, -60, FALSE),
    (16, 'EN_ATTENTE', 1,  -1, FALSE),
    (17, 'EN_ATTENTE', 2,  -2, FALSE),
    (18, 'EN_ATTENTE', 1,  -3, FALSE)
)
INSERT INTO abonnement (id, montant, date_debut, date_fin, statut, renouvellement_auto, formule_id, utilisateur_id)
SELECT
    p.id, f.prix,
    (CURRENT_DATE + p.jours_offset)::date,
    (CURRENT_DATE + p.jours_offset + make_interval(months => f.duree_mois))::date,
    p.statut, p.auto_renouv, p.formule_id, u.id
FROM plan p
JOIN formule f ON f.id = p.formule_id
JOIN users   u ON u.rn = ((p.id - 1) % u.cnt) + 1
ON CONFLICT (id) DO NOTHING;

WITH plan(pid, aid, statut, operateur, jours_offset) AS (VALUES
    ( 1,  1, 'REUSSI',    'ORANGE_MONEY', -30),
    ( 2,  2, 'REUSSI',    'MTN_MOMO',     -10),
    ( 3,  3, 'REUSSI',    'ORANGE_MONEY', -60),
    ( 4,  4, 'REUSSI',    'MTN_MOMO',      -5),
    ( 5,  5, 'REUSSI',    'ORANGE_MONEY', -20),
    ( 6,  6, 'REUSSI',    'MTN_MOMO',     -90),
    ( 7,  7, 'REUSSI',    'ORANGE_MONEY', -15),
    ( 8,  8, 'REUSSI',    'MTN_MOMO',     -40),
    ( 9,  9, 'REUSSI',    'ORANGE_MONEY', -45),
    (10, 10, 'REUSSI',    'MTN_MOMO',      -1),
    (11, 11, 'REUSSI',    'ORANGE_MONEY', -60),
    (12, 12, 'REUSSI',    'MTN_MOMO',    -120),
    (13, 13, 'REUSSI',    'ORANGE_MONEY',-400),
    (14, 14, 'REUSSI',    'MTN_MOMO',     -30),
    (15, 15, 'REUSSI',    'ORANGE_MONEY', -60),
    (16, 16, 'ECHOUE',    'MTN_MOMO',      -1),
    (17, 17, 'EN_ATTENTE','ORANGE_MONEY',  -2),
    (18, 18, 'ECHOUE',    'ORANGE_MONEY',  -3),
    (19, 18, 'ECHOUE',    'MTN_MOMO',      -2)
)
INSERT INTO paiement (id, montant, date_paiement, operateur, numero_mobile_money, reference, statut, abonnement_id)
SELECT
    pp.pid, a.montant,
    (CURRENT_DATE + pp.jours_offset + interval '10 hours')::timestamptz,
    pp.operateur,
    CASE WHEN pp.operateur = 'ORANGE_MONEY'
         THEN '+237690000' || lpad(pp.pid::text, 3, '0')
         ELSE '+237670000' || lpad(pp.pid::text, 3, '0') END,
    'SIM-' || CASE WHEN pp.operateur = 'ORANGE_MONEY' THEN 'OM' ELSE 'MOMO' END
             || '-' || lpad(pp.pid::text, 6, '0'),
    pp.statut, pp.aid
FROM plan pp
JOIN abonnement a ON a.id = pp.aid
ON CONFLICT (id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('formule', 'id'),    COALESCE((SELECT MAX(id) FROM formule),    1), TRUE);
SELECT setval(pg_get_serial_sequence('abonnement', 'id'), COALESCE((SELECT MAX(id) FROM abonnement), 1), TRUE);
SELECT setval(pg_get_serial_sequence('paiement', 'id'),   COALESCE((SELECT MAX(id) FROM paiement),   1), TRUE);