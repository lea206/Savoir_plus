-- =============================================================================
-- Module : auth — données de démonstration (Lot 2/7)
-- Identifiants locaux de démonstration UNIQUEMENT (ne jamais utiliser en prod) :
--   - admin@savoirplus.cm          / Admin2026!
--   - eleve.gratuit@savoirplus.cm  / Eleve2026!
--   - eleve.abonne@savoirplus.cm   / Eleve2026!
--   - eleve.3e@savoirplus.cm       / Eleve2026!
-- Empreintes BCrypt ($2a$10$) compatibles Spring Security BCryptPasswordEncoder.
-- =============================================================================

INSERT INTO utilisateur (
    id, nom, prenom, courriel, mot_de_passe_hache, telephone, role, actif,
    photo, date_inscription, derniere_connexion, langue, theme,
    classe_id, date_naissance, ville, etablissement, economie_donnees, objectif_hebdomadaire,
    fonction, double_authentification
) VALUES
    (
        1, 'Admin', 'SavoirPlus', 'admin@savoirplus.cm',
        '$2a$10$wsr0amoBYPOYz615R0ppzeLtzyItcXhXZWYfO0zTU5ExzxUiZHdcS',
        '+237690000001', 'ADMIN', TRUE,
        NULL, '2026-12-01', '2026-12-23T08:00:00Z', 'FRANCAIS', 'SOMBRE',
        NULL, NULL, NULL, NULL, FALSE, 0,
        'Administrateur principal', TRUE
    ),
    (
        2, 'Ndongo', 'Paul', 'eleve.gratuit@savoirplus.cm',
        '$2a$10$hXkAGrXqq3DpyZjSGm0Y3e5q5pwgDe6A7jekeQOJ/86NIIM9rJS5G',
        '+237670000002', 'ELEVE', TRUE,
        NULL, '2026-12-10', '2026-12-22T18:30:00Z', 'FRANCAIS', 'CLAIR',
        3, '2009-05-14', 'Yaoundé', 'Lycée Général Leclerc', FALSE, 6,
        NULL, FALSE
    ),
    (
        3, 'Kamga', 'Claire', 'eleve.abonne@savoirplus.cm',
        '$2a$10$hXkAGrXqq3DpyZjSGm0Y3e5q5pwgDe6A7jekeQOJ/86NIIM9rJS5G',
        '+237690000003', 'ELEVE', TRUE,
        NULL, '2026-12-05', '2026-12-23T07:45:00Z', 'FRANCAIS', 'SOMBRE',
        3, '2008-11-02', 'Douala', 'Lycée Joss', TRUE, 8,
        NULL, FALSE
    ),
    (
        4, 'Mbarga', 'Léa', 'eleve.3e@savoirplus.cm',
        '$2a$10$hXkAGrXqq3DpyZjSGm0Y3e5q5pwgDe6A7jekeQOJ/86NIIM9rJS5G',
        '+237655000004', 'ELEVE', TRUE,
        NULL, '2026-12-12', '2026-12-21T16:10:00Z', 'FRANCAIS', 'CLAIR',
        1, '2012-03-20', 'Bafoussam', 'Lycée Classique de Bafoussam', TRUE, 5,
        NULL, FALSE
    )
ON CONFLICT (id) DO NOTHING;

INSERT INTO jeton_reinitialisation (id, valeur, date_expiration, utilise, utilisateur_id) VALUES
    (1, 'demo-reset-token-paul-2026', '2026-12-24T12:00:00Z', FALSE, 2)
ON CONFLICT (id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('utilisateur', 'id'),            COALESCE((SELECT MAX(id) FROM utilisateur), 1), TRUE);
SELECT setval(pg_get_serial_sequence('jeton_reinitialisation', 'id'), COALESCE((SELECT MAX(id) FROM jeton_reinitialisation), 1), TRUE);
