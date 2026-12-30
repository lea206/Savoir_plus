CREATE TABLE signalement (
    id                BIGSERIAL    PRIMARY KEY,
    motif             VARCHAR(30)  NOT NULL,
    date_signalement  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    traite            BOOLEAN      NOT NULL DEFAULT FALSE,
    commentaire_id    BIGINT       NOT NULL,
    utilisateur_id    BIGINT       NOT NULL,

    CONSTRAINT fk_signalement_commentaire
        FOREIGN KEY (commentaire_id) REFERENCES commentaire (id)
        ON DELETE CASCADE,
    CONSTRAINT fk_signalement_utilisateur
        FOREIGN KEY (utilisateur_id) REFERENCES utilisateur (id)
        ON DELETE CASCADE,
    CONSTRAINT chk_signalement_motif
        CHECK (motif IN ('SPAM', 'PROPOS_DEPLACES', 'LIEN_EXTERNE', 'ERREUR_SIGNALEE')),
    CONSTRAINT uq_signalement_utilisateur_commentaire
        UNIQUE (utilisateur_id, commentaire_id)
);

CREATE INDEX idx_signalement_commentaire ON signalement (commentaire_id);
CREATE INDEX idx_signalement_traite      ON signalement (traite);

CREATE TABLE historique_modification (
    id                 BIGSERIAL    PRIMARY KEY,
    date_modification  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    description        TEXT         NOT NULL,
    lecon_id           BIGINT       NOT NULL,
    admin_id           BIGINT       NOT NULL,

    CONSTRAINT fk_historique_lecon
        FOREIGN KEY (lecon_id) REFERENCES lecon (id)
        ON DELETE CASCADE,
    CONSTRAINT fk_historique_admin
        FOREIGN KEY (admin_id) REFERENCES utilisateur (id)
        ON DELETE RESTRICT
);

CREATE INDEX idx_historique_lecon ON historique_modification (lecon_id, date_modification DESC);
CREATE INDEX idx_historique_admin ON historique_modification (admin_id);

CREATE TABLE parametres_plateforme (
    id                         INTEGER     PRIMARY KEY DEFAULT 1,
    langue_defaut              VARCHAR(20) NOT NULL DEFAULT 'FRANCAIS',
    theme_defaut               VARCHAR(20) NOT NULL DEFAULT 'CLAIR',
    qualite_video_defaut       VARCHAR(10) NOT NULL DEFAULT 'Q480P',
    inscriptions_ouvertes      BOOLEAN     NOT NULL DEFAULT TRUE,
    seuil_signalements         INTEGER     NOT NULL DEFAULT 3,
    bloquer_liens_externes     BOOLEAN     NOT NULL DEFAULT TRUE,
    filtrer_numeros            BOOLEAN     NOT NULL DEFAULT TRUE,
    valider_avant_publication  BOOLEAN     NOT NULL DEFAULT FALSE,

    CONSTRAINT chk_parametres_singleton
        CHECK (id = 1),
    CONSTRAINT chk_parametres_langue
        CHECK (langue_defaut IN ('FRANCAIS', 'ANGLAIS')),
    CONSTRAINT chk_parametres_theme
        CHECK (theme_defaut IN ('CLAIR', 'SOMBRE')),
    CONSTRAINT chk_parametres_qualite
        CHECK (qualite_video_defaut IN ('Q360P', 'Q480P', 'Q720P')),
    CONSTRAINT chk_parametres_seuil
        CHECK (seuil_signalements >= 1)
);
