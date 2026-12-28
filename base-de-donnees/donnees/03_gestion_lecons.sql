-- =============================================================================
-- Module : gestion-lecons — données de démonstration (Lot 3/7)
-- =============================================================================

INSERT INTO enseignant (id, nom, fonction) VALUES
    (1, 'M. Tchoumi Jean',   'Professeur certifié de Mathématiques'),
    (2, 'Mme Nguema Claire', 'Professeure certifiée de Physique-Chimie'),
    (3, 'Dr. Fonkem Paul',   'Mathematics Senior Teacher')
ON CONFLICT (id) DO NOTHING;

INSERT INTO lecon (
    id, titre, description, fichier_video, miniature, duree, ordre,
    mots_cles, objectifs, statut, reservee_abonnes,
    date_creation, date_publication, nombre_vues,
    chapitre_id, enseignant_id, admin_id
) VALUES
    (
        1, 'Limites et continuité',
        'Découvre les notions de limite finie, limite infinie et continuité d''une fonction numérique en un point.',
        'videos/maths-tle-c/limites-continuite.mp4',
        'miniatures/maths-tle-c/limites-continuite.jpg',
        960, 1,
        ARRAY['limites', 'continuité', 'fonctions', 'terminale'],
        ARRAY['Calculer une limite simple', 'Identifier une forme indéterminée', 'Vérifier la continuité en un point'],
        'PUBLIEE', FALSE,
        '2026-12-02T09:00:00Z', '2026-12-03T10:00:00Z', 142,
        2, 1, 1
    ),
    (
        2, 'Dérivées et études de fonctions',
        'Méthode complète pour dériver une fonction composée et dresser son tableau de variations.',
        'videos/maths-tle-c/derivees-etudes.mp4',
        'miniatures/maths-tle-c/derivees-etudes.jpg',
        1200, 2,
        ARRAY['dérivée', 'variations', 'tangente', 'bac'],
        ARRAY['Appliquer les règles de dérivation', 'Déterminer le signe de la dérivée', 'Tracer la courbe représentative'],
        'PUBLIEE', TRUE,
        '2026-12-04T09:00:00Z', '2026-12-05T10:00:00Z', 98,
        2, 1, 1
    ),
    (
        3, 'Primitives usuelles',
        'Tableau des primitives de base et astuces pour reconnaître la forme u''/u.',
        'videos/maths-tle-c/primitives-usuelles.mp4',
        'miniatures/maths-tle-c/primitives-usuelles.jpg',
        840, 1,
        ARRAY['primitives', 'intégrales', 'terminale'],
        ARRAY['Mémoriser les primitives usuelles', 'Vérifier une primitive par dérivation'],
        'PUBLIEE', FALSE,
        '2026-12-06T09:00:00Z', '2026-12-07T10:00:00Z', 76,
        3, 1, 1
    ),
    (
        4, 'Oscillations libres d''un circuit RLC',
        'Équation différentielle, régime pseudo-périodique et conservation de l''énergie dans un circuit RLC.',
        'videos/physique-tle-c/circuit-rlc.mp4',
        'miniatures/physique-tle-c/circuit-rlc.jpg',
        1080, 1,
        ARRAY['rlc', 'oscillations', 'électricité', 'physique'],
        ARRAY['Établir l''équation différentielle du circuit', 'Distinguer les trois régimes'],
        'PUBLIEE', TRUE,
        '2026-12-08T09:00:00Z', '2026-12-09T10:00:00Z', 64,
        4, 2, 1
    ),
    (
        5, 'Équations du premier degré',
        'Résoudre pas à pas une équation du premier degré à une inconnue avec des exercices corrigés.',
        'videos/maths-3e/equations-1er-degre.mp4',
        'miniatures/maths-3e/equations-1er-degre.jpg',
        720, 1,
        ARRAY['équation', 'algèbre', '3e', 'bepc'],
        ARRAY['Isoler l''inconnue', 'Vérifier la solution trouvée'],
        'PUBLIEE', FALSE,
        '2026-12-10T09:00:00Z', '2026-12-11T10:00:00Z', 115,
        1, 1, 1
    ),
    (
        6, 'Théorème de l''énergie cinétique',
        'Leçon en préparation sur le travail d''une force et le théorème de l''énergie cinétique.',
        'videos/physique-tle-c/energie-cinetique.mp4',
        NULL,
        900, 1,
        ARRAY['mécanique', 'énergie', 'cinétique'],
        ARRAY['Énoncer le théorème de l''énergie cinétique'],
        'BROUILLON', FALSE,
        '2026-12-15T14:00:00Z', NULL, 0,
        5, 2, 1
    ),
    (
        7, 'Factorisation avancée',
        'Leçon temporairement masquée pour mise à jour des exemples corrigés.',
        'videos/maths-3e/factorisation.mp4',
        NULL,
        660, 2,
        ARRAY['factorisation', 'identités remarquables', '3e'],
        ARRAY['Utiliser les identités remarquables'],
        'MASQUEE', FALSE,
        '2026-12-12T11:00:00Z', '2026-12-12T15:00:00Z', 19,
        1, 1, 1
    ),
    (
        8, 'Solving Quadratic Equations',
        'Learn how to solve quadratic equations by factoring, completing the square, and using the quadratic formula.',
        'videos/maths-form5/quadratic-equations.mp4',
        'miniatures/maths-form5/quadratic-equations.jpg',
        780, 1,
        ARRAY['quadratic', 'algebra', 'gce', 'form5'],
        ARRAY['Use the quadratic formula', 'Check solutions by substitution'],
        'PUBLIEE', FALSE,
        '2026-12-13T09:00:00Z', '2026-12-14T10:00:00Z', 53,
        7, 3, 1
    )
ON CONFLICT (id) DO NOTHING;

INSERT INTO fichier_joint (id, nom, type, taille, chemin, lecon_id) VALUES
    (1, 'Fiche méthode — Limites et continuité.pdf', 'application/pdf', 245760, 'fichiers/fiche-limites.pdf', 1),
    (2, 'Énoncés des exercices — Dérivées.pdf',      'application/pdf', 389120, 'fichiers/exercices-derivees.pdf', 2),
    (3, 'Schémas et formules — Circuit RLC.pdf',     'application/pdf', 512000, 'fichiers/schemas-rlc.pdf', 4)
ON CONFLICT (id) DO NOTHING;

INSERT INTO partie_video (id, ordre, instant, titre, lecon_id) VALUES
    (1, 1,   0, 'Introduction et prérequis',            1),
    (2, 2, 135, 'Limite finie en un point',             1),
    (3, 3, 400, 'Limites infinies et asymptotes',       1),
    (4, 4, 665, 'Continuité d''une fonction',           1),
    (5, 5, 850, 'Exercice bilan corrigé',               1),
    (6, 1,   0, 'Présentation du dipôle RLC',           4),
    (7, 2, 310, 'Mise en équation différentielle',      4),
    (8, 3, 720, 'Étude énergétique et synthèse',        4)
ON CONFLICT (id) DO NOTHING;

INSERT INTO version_video (id, qualite, chemin, taille, lecon_id) VALUES
    (1, 'Q360P', 'videos/maths-tle-c/limites-continuite-360p.mp4', 28000000, 1),
    (2, 'Q480P', 'videos/maths-tle-c/limites-continuite-480p.mp4', 49000000, 1),
    (3, 'Q720P', 'videos/maths-tle-c/limites-continuite-720p.mp4', 92000000, 1),
    (4, 'Q360P', 'videos/maths-tle-c/derivees-etudes-360p.mp4',    35000000, 2),
    (5, 'Q480P', 'videos/maths-tle-c/derivees-etudes-480p.mp4',    61000000, 2),
    (6, 'Q720P', 'videos/maths-tle-c/derivees-etudes-720p.mp4',   115000000, 2)
ON CONFLICT (id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('enseignant', 'id'),    COALESCE((SELECT MAX(id) FROM enseignant), 1), TRUE);
SELECT setval(pg_get_serial_sequence('lecon', 'id'),         COALESCE((SELECT MAX(id) FROM lecon), 1), TRUE);
SELECT setval(pg_get_serial_sequence('fichier_joint', 'id'), COALESCE((SELECT MAX(id) FROM fichier_joint), 1), TRUE);
SELECT setval(pg_get_serial_sequence('partie_video', 'id'),  COALESCE((SELECT MAX(id) FROM partie_video), 1), TRUE);
SELECT setval(pg_get_serial_sequence('version_video', 'id'), COALESCE((SELECT MAX(id) FROM version_video), 1), TRUE);
