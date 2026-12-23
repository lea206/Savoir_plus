-- =============================================================================
-- Module : lecture (Lot 4/7)
-- Ordre d'exécution : 4e (après 02_auth et 03_gestion_lecons)
-- Contenu : progression, j_aime, commentaire
-- Source  : Diagramme de classes UML Savoir+ v2 (toutes les classes retenues)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Table progression (reprise de lecture et suivi élève par leçon)
--    Clé primaire composite : (utilisateur_id, lecon_id) — une seule ligne par couple.
--    RG-9 : sauvegardée toutes les 10 s et en pause ; terminée à >= 90 %.
-- -----------------------------------------------------------------------------
CREATE TABLE progression (
    utilisateur_id     BIGINT       NOT NULL,
    lecon_id           BIGINT       NOT NULL,
    derniere_position  INTEGER      NOT NULL DEFAULT 0,
    terminee           BOOLEAN      NOT NULL DEFAULT FALSE,
    date_maj           TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    temps_visionne     INTEGER      NOT NULL DEFAULT 0,
    qualite_choisie    VARCHAR(10),
    appareil           VARCHAR(100),

    CONSTRAINT pk_progression PRIMARY KEY (utilisateur_id, lecon_id),
    CONSTRAINT fk_progression_utilisateur
        FOREIGN KEY (utilisateur_id) REFERENCES utilisateur (id)
        ON DELETE CASCADE,
    CONSTRAINT fk_progression_lecon
        FOREIGN KEY (lecon_id) REFERENCES lecon (id)
        ON DELETE CASCADE,
    CONSTRAINT chk_progression_position CHECK (derniere_position >= 0),
    CONSTRAINT chk_progression_temps    CHECK (temps_visionne >= 0),
    CONSTRAINT chk_progression_qualite  CHECK (qualite_choisie IS NULL OR qualite_choisie IN ('Q360P', 'Q480P', 'Q720P'))
);

CREATE INDEX idx_progression_lecon ON progression (lecon_id);

COMMENT ON TABLE progression IS 'Progression et reprise de lecture d''un élève sur une leçon.';
COMMENT ON COLUMN progression.derniere_position IS 'Dernière position lue en secondes.';
COMMENT ON COLUMN progression.temps_visionne IS 'Temps cumulé visionné en secondes.';

-- -----------------------------------------------------------------------------
-- 2. Table j_aime (mention J'aime unique par couple utilisateur / leçon — RG-7)
-- -----------------------------------------------------------------------------
CREATE TABLE j_aime (
    utilisateur_id  BIGINT      NOT NULL,
    lecon_id        BIGINT      NOT NULL,
    date_jaime      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_j_aime PRIMARY KEY (utilisateur_id, lecon_id),
    CONSTRAINT fk_j_aime_utilisateur
        FOREIGN KEY (utilisateur_id) REFERENCES utilisateur (id)
        ON DELETE CASCADE,
    CONSTRAINT fk_j_aime_lecon
        FOREIGN KEY (lecon_id) REFERENCES lecon (id)
        ON DELETE CASCADE
);

CREATE INDEX idx_j_aime_lecon ON j_aime (lecon_id);

COMMENT ON TABLE j_aime IS 'Likes des élèves sur les leçons (couple unique).';

-- -----------------------------------------------------------------------------
-- 3. Table commentaire (plusieurs commentaires autorisés par utilisateur/leçon)
--    Relation : utilisateur 1 ── 0..* commentaire ; lecon 1 ── 0..* commentaire
--    RG-10 : texte non vide, 500 caractères maximum.
-- -----------------------------------------------------------------------------
CREATE TABLE commentaire (
    id                BIGSERIAL    PRIMARY KEY,
    texte             VARCHAR(500) NOT NULL,
    date_commentaire  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    statut            VARCHAR(20)  NOT NULL DEFAULT 'PUBLIE',
    utilisateur_id    BIGINT       NOT NULL,
    lecon_id          BIGINT       NOT NULL,

    CONSTRAINT fk_commentaire_utilisateur
        FOREIGN KEY (utilisateur_id) REFERENCES utilisateur (id)
        ON DELETE CASCADE,
    CONSTRAINT fk_commentaire_lecon
        FOREIGN KEY (lecon_id) REFERENCES lecon (id)
        ON DELETE CASCADE,
    CONSTRAINT chk_commentaire_texte_non_vide CHECK (char_length(btrim(texte)) > 0),
    CONSTRAINT chk_commentaire_statut         CHECK (statut IN ('PUBLIE', 'EN_ATTENTE', 'MASQUE'))
);

CREATE INDEX idx_commentaire_lecon       ON commentaire (lecon_id, date_commentaire DESC);
CREATE INDEX idx_commentaire_utilisateur ON commentaire (utilisateur_id);
CREATE INDEX idx_commentaire_statut      ON commentaire (statut);

COMMENT ON TABLE commentaire IS 'Commentaires postés sous une leçon vidéo.';
COMMENT ON COLUMN commentaire.statut IS 'Enum StatutCommentaire : PUBLIE, EN_ATTENTE ou MASQUE.';
