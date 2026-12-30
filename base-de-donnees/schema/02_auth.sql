CREATE TABLE utilisateur (
    id                      BIGSERIAL    PRIMARY KEY,
    nom                     VARCHAR(100) NOT NULL,
    prenom                  VARCHAR(100) NOT NULL,
    courriel                VARCHAR(180) NOT NULL,
    mot_de_passe_hache      VARCHAR(255) NOT NULL,
    telephone               VARCHAR(30),
    role                    VARCHAR(20)  NOT NULL,
    actif                   BOOLEAN      NOT NULL DEFAULT TRUE,
    photo                   VARCHAR(500),
    date_inscription        DATE         NOT NULL DEFAULT CURRENT_DATE,
    derniere_connexion      TIMESTAMPTZ,
    langue                  VARCHAR(20)  NOT NULL DEFAULT 'FRANCAIS',
    theme                   VARCHAR(20)  NOT NULL DEFAULT 'CLAIR',
    classe_id               BIGINT,
    date_naissance          DATE,
    ville                   VARCHAR(100),
    etablissement           VARCHAR(150),
    economie_donnees        BOOLEAN      NOT NULL DEFAULT FALSE,
    objectif_hebdomadaire   INTEGER      NOT NULL DEFAULT 5,
    fonction                VARCHAR(100),
    double_authentification BOOLEAN      NOT NULL DEFAULT FALSE,

    CONSTRAINT uq_utilisateur_courriel UNIQUE (courriel),
    CONSTRAINT fk_utilisateur_classe
        FOREIGN KEY (classe_id) REFERENCES classe (id)
        ON DELETE RESTRICT,
    CONSTRAINT chk_utilisateur_role
        CHECK (role IN ('ELEVE', 'ADMIN')),
    CONSTRAINT chk_utilisateur_langue
        CHECK (langue IN ('FRANCAIS', 'ANGLAIS')),
    CONSTRAINT chk_utilisateur_theme
        CHECK (theme IN ('CLAIR', 'SOMBRE')),
    CONSTRAINT chk_utilisateur_objectif
        CHECK (objectif_hebdomadaire >= 0),
    CONSTRAINT chk_utilisateur_role_classe
        CHECK (
            (role = 'ELEVE' AND classe_id IS NOT NULL)
            OR (role = 'ADMIN' AND classe_id IS NULL)
        )
);

CREATE INDEX idx_utilisateur_classe ON utilisateur (classe_id);
CREATE INDEX idx_utilisateur_role   ON utilisateur (role);

CREATE TABLE jeton_reinitialisation (
    id               BIGSERIAL    PRIMARY KEY,
    valeur           VARCHAR(255) NOT NULL,
    date_expiration  TIMESTAMPTZ  NOT NULL,
    utilise          BOOLEAN      NOT NULL DEFAULT FALSE,
    utilisateur_id   BIGINT       NOT NULL,

    CONSTRAINT uq_jeton_valeur UNIQUE (valeur),
    CONSTRAINT fk_jeton_utilisateur
        FOREIGN KEY (utilisateur_id) REFERENCES utilisateur (id)
        ON DELETE CASCADE
);

CREATE INDEX idx_jeton_utilisateur ON jeton_reinitialisation (utilisateur_id);
