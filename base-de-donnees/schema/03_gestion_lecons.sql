-- =============================================================================
-- Module : gestion-lecons (Lot 3/7)
-- Ordre d'exécution : 3e (après 01_taxonomie et 02_auth)
-- Contenu : enseignant, lecon, fichier_joint, partie_video, version_video
-- Source  : Diagramme de classes UML Savoir+ v2 (toutes les classes retenues)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Table enseignant (auteur pédagogique présenté dans la fiche leçon)
--    Relation : enseignant 0..1 ── 0..* lecon
-- -----------------------------------------------------------------------------
CREATE TABLE enseignant (
    id        BIGSERIAL    PRIMARY KEY,
    nom       VARCHAR(150) NOT NULL,
    fonction  VARCHAR(150) NOT NULL
);

COMMENT ON TABLE enseignant IS 'Enseignant ayant conçu ou présenté une ou plusieurs leçons vidéo.';

-- -----------------------------------------------------------------------------
-- 2. Table lecon
--    Relations :
--      - chapitre    1 ◆── 0..* lecon (contient)
--      - enseignant  0..1 ─ 0..* lecon
--      - utilisateur 1 ─── 0..* lecon (crée : admin_id)
--    Les tableaux TEXT[] (mots_cles, objectifs) traduisent String [0..*].
-- -----------------------------------------------------------------------------
CREATE TABLE lecon (
    id                BIGSERIAL    PRIMARY KEY,
    titre             VARCHAR(200) NOT NULL,
    description       TEXT         NOT NULL,
    fichier_video     VARCHAR(500) NOT NULL,
    miniature         VARCHAR(500),
    duree             INTEGER      NOT NULL,
    ordre             INTEGER      NOT NULL,
    mots_cles         TEXT[]       NOT NULL DEFAULT '{}',
    objectifs         TEXT[]       NOT NULL DEFAULT '{}',
    statut            VARCHAR(20)  NOT NULL DEFAULT 'BROUILLON',
    reservee_abonnes  BOOLEAN      NOT NULL DEFAULT FALSE,
    date_creation     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    date_publication  TIMESTAMPTZ,
    nombre_vues       INTEGER      NOT NULL DEFAULT 0,
    chapitre_id       BIGINT       NOT NULL,
    enseignant_id     BIGINT,
    admin_id          BIGINT       NOT NULL,

    CONSTRAINT fk_lecon_chapitre
        FOREIGN KEY (chapitre_id) REFERENCES chapitre (id)
        ON DELETE RESTRICT,
    CONSTRAINT fk_lecon_enseignant
        FOREIGN KEY (enseignant_id) REFERENCES enseignant (id)
        ON DELETE SET NULL,
    CONSTRAINT fk_lecon_admin
        FOREIGN KEY (admin_id) REFERENCES utilisateur (id)
        ON DELETE RESTRICT,
    CONSTRAINT chk_lecon_duree       CHECK (duree > 0),
    CONSTRAINT chk_lecon_ordre       CHECK (ordre > 0),
    CONSTRAINT chk_lecon_nombre_vues CHECK (nombre_vues >= 0),
    CONSTRAINT chk_lecon_statut      CHECK (statut IN ('BROUILLON', 'PUBLIEE', 'MASQUEE')),
    CONSTRAINT uq_lecon_chapitre_ordre UNIQUE (chapitre_id, ordre)
);

CREATE INDEX idx_lecon_chapitre   ON lecon (chapitre_id);
CREATE INDEX idx_lecon_enseignant ON lecon (enseignant_id);
CREATE INDEX idx_lecon_admin      ON lecon (admin_id);
CREATE INDEX idx_lecon_statut     ON lecon (statut);
CREATE INDEX idx_lecon_mots_cles  ON lecon USING GIN (mots_cles);

COMMENT ON TABLE lecon IS 'Leçon vidéo appartenant à un chapitre (RG-2).';
COMMENT ON COLUMN lecon.duree IS 'Durée totale de la vidéo en secondes.';
COMMENT ON COLUMN lecon.statut IS 'Enum StatutLecon : BROUILLON, PUBLIEE ou MASQUEE.';
COMMENT ON COLUMN lecon.admin_id IS 'Administrateur ayant créé la leçon.';

-- -----------------------------------------------------------------------------
-- 3. Table fichier_joint (supports PDF téléchargeables associés à une leçon)
--    Relation : lecon 1 ◆── 0..* fichier_joint
-- -----------------------------------------------------------------------------
CREATE TABLE fichier_joint (
    id        BIGSERIAL    PRIMARY KEY,
    nom       VARCHAR(200) NOT NULL,
    type      VARCHAR(50)  NOT NULL,
    taille    BIGINT       NOT NULL,
    chemin    VARCHAR(500) NOT NULL,
    lecon_id  BIGINT       NOT NULL,

    CONSTRAINT fk_fichier_joint_lecon
        FOREIGN KEY (lecon_id) REFERENCES lecon (id)
        ON DELETE CASCADE,
    CONSTRAINT chk_fichier_joint_taille CHECK (taille >= 0)
);

CREATE INDEX idx_fichier_joint_lecon ON fichier_joint (lecon_id);

COMMENT ON TABLE fichier_joint IS 'Ressource téléchargeable (PDF, fiche d''exercices) liée à une leçon.';
COMMENT ON COLUMN fichier_joint.taille IS 'Taille du fichier en octets.';

-- -----------------------------------------------------------------------------
-- 4. Table partie_video (chapitrage / plan minuté d'une vidéo)
--    Relation : lecon 1 ◆── 0..* partie_video
-- -----------------------------------------------------------------------------
CREATE TABLE partie_video (
    id        BIGSERIAL    PRIMARY KEY,
    ordre     INTEGER      NOT NULL,
    instant   INTEGER      NOT NULL,
    titre     VARCHAR(200) NOT NULL,
    lecon_id  BIGINT       NOT NULL,

    CONSTRAINT fk_partie_video_lecon
        FOREIGN KEY (lecon_id) REFERENCES lecon (id)
        ON DELETE CASCADE,
    CONSTRAINT chk_partie_video_ordre   CHECK (ordre > 0),
    CONSTRAINT chk_partie_video_instant CHECK (instant >= 0),
    CONSTRAINT uq_partie_video_lecon_ordre UNIQUE (lecon_id, ordre)
);

CREATE INDEX idx_partie_video_lecon ON partie_video (lecon_id);

COMMENT ON TABLE partie_video IS 'Repère temporel (plan de la vidéo) dans une leçon.';
COMMENT ON COLUMN partie_video.instant IS 'Instant de début de la partie en secondes.';

-- -----------------------------------------------------------------------------
-- 5. Table version_video (variantes de résolution 360p / 480p / 720p)
--    Relation : lecon 1 ◆── 0..* version_video
-- -----------------------------------------------------------------------------
CREATE TABLE version_video (
    id        BIGSERIAL    PRIMARY KEY,
    qualite   VARCHAR(10)  NOT NULL,
    chemin    VARCHAR(500) NOT NULL,
    taille    BIGINT       NOT NULL,
    lecon_id  BIGINT       NOT NULL,

    CONSTRAINT fk_version_video_lecon
        FOREIGN KEY (lecon_id) REFERENCES lecon (id)
        ON DELETE CASCADE,
    CONSTRAINT chk_version_video_qualite CHECK (qualite IN ('Q360P', 'Q480P', 'Q720P')),
    CONSTRAINT chk_version_video_taille  CHECK (taille >= 0),
    CONSTRAINT uq_version_video_lecon_qualite UNIQUE (lecon_id, qualite)
);

CREATE INDEX idx_version_video_lecon ON version_video (lecon_id);

COMMENT ON TABLE version_video IS 'Fichier vidéo décliné par qualité (Q360P, Q480P, Q720P).';
