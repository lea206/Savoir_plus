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
