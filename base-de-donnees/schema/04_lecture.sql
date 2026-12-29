-- Module lecture (Mvesso-André)
-- À exécuter après : 02_auth, 03_gestion_lecons
-- Tables : progression, j_aime, commentaire

CREATE TABLE IF NOT EXISTS progression (
    id                 BIGSERIAL PRIMARY KEY,
    utilisateur_id     BIGINT      NOT NULL,
    lecon_id           BIGINT      NOT NULL,
    derniere_position  INTEGER     NOT NULL DEFAULT 0 CHECK (derniere_position >= 0),
    terminee           BOOLEAN     NOT NULL DEFAULT FALSE,
    date_maj           TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_progression_utilisateur FOREIGN KEY (utilisateur_id) REFERENCES utilisateur (id) ON DELETE CASCADE,
    CONSTRAINT fk_progression_lecon       FOREIGN KEY (lecon_id)       REFERENCES lecon (id)       ON DELETE CASCADE,
    CONSTRAINT uq_progression_utilisateur_lecon UNIQUE (utilisateur_id, lecon_id)
);

CREATE INDEX IF NOT EXISTS idx_progression_utilisateur ON progression (utilisateur_id);
CREATE INDEX IF NOT EXISTS idx_progression_lecon       ON progression (lecon_id);

CREATE TABLE IF NOT EXISTS j_aime (
    id             BIGSERIAL PRIMARY KEY,
    utilisateur_id BIGINT    NOT NULL,
    lecon_id       BIGINT    NOT NULL,
    date_jaime     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_jaime_utilisateur FOREIGN KEY (utilisateur_id) REFERENCES utilisateur (id) ON DELETE CASCADE,
    CONSTRAINT fk_jaime_lecon       FOREIGN KEY (lecon_id)       REFERENCES lecon (id)       ON DELETE CASCADE,
    CONSTRAINT uq_jaime_utilisateur_lecon UNIQUE (utilisateur_id, lecon_id)
);

CREATE INDEX IF NOT EXISTS idx_jaime_lecon ON j_aime (lecon_id);

CREATE TABLE IF NOT EXISTS commentaire (
    id               BIGSERIAL PRIMARY KEY,
    texte            VARCHAR(500) NOT NULL CHECK (char_length(trim(texte)) > 0),
    date_commentaire TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    masque           BOOLEAN      NOT NULL DEFAULT FALSE,
    utilisateur_id   BIGINT       NOT NULL,
    lecon_id         BIGINT       NOT NULL,
    CONSTRAINT fk_commentaire_utilisateur FOREIGN KEY (utilisateur_id) REFERENCES utilisateur (id) ON DELETE CASCADE,
    CONSTRAINT fk_commentaire_lecon       FOREIGN KEY (lecon_id)       REFERENCES lecon (id)       ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_commentaire_lecon ON commentaire (lecon_id, date_commentaire DESC);
CREATE INDEX IF NOT EXISTS idx_commentaire_utilisateur ON commentaire (utilisateur_id);
