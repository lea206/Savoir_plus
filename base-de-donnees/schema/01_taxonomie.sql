CREATE TABLE systeme_educatif (
    id      BIGSERIAL    PRIMARY KEY,
    code    VARCHAR(10)  NOT NULL,
    nom     VARCHAR(100) NOT NULL,
    langue  VARCHAR(20)  NOT NULL,
    actif   BOOLEAN      NOT NULL DEFAULT TRUE,

    CONSTRAINT uq_systeme_educatif_code   UNIQUE (code),
    CONSTRAINT uq_systeme_educatif_nom    UNIQUE (nom),
    CONSTRAINT chk_systeme_educatif_langue CHECK (langue IN ('FRANCAIS', 'ANGLAIS'))
);

CREATE TABLE cycle (
    id                   BIGSERIAL    PRIMARY KEY,
    nom                  VARCHAR(100) NOT NULL,
    ordre                INTEGER      NOT NULL,
    actif                BOOLEAN      NOT NULL DEFAULT TRUE,
    systeme_educatif_id  BIGINT       NOT NULL,

    CONSTRAINT fk_cycle_systeme
        FOREIGN KEY (systeme_educatif_id) REFERENCES systeme_educatif (id)
        ON DELETE RESTRICT,
    CONSTRAINT chk_cycle_ordre CHECK (ordre > 0),
    CONSTRAINT uq_cycle_systeme_nom   UNIQUE (systeme_educatif_id, nom),
    CONSTRAINT uq_cycle_systeme_ordre UNIQUE (systeme_educatif_id, ordre)
);

CREATE INDEX idx_cycle_systeme ON cycle (systeme_educatif_id);

CREATE TABLE classe (
    id        BIGSERIAL    PRIMARY KEY,
    nom       VARCHAR(100) NOT NULL,
    serie     VARCHAR(50),
    ordre     INTEGER      NOT NULL,
    cycle_id  BIGINT       NOT NULL,

    CONSTRAINT fk_classe_cycle
        FOREIGN KEY (cycle_id) REFERENCES cycle (id)
        ON DELETE RESTRICT,
    CONSTRAINT chk_classe_ordre CHECK (ordre > 0),
    CONSTRAINT uq_classe_cycle_nom_serie UNIQUE NULLS NOT DISTINCT (cycle_id, nom, serie),
    CONSTRAINT uq_classe_cycle_ordre     UNIQUE (cycle_id, ordre)
);

CREATE INDEX idx_classe_cycle ON classe (cycle_id);

CREATE TABLE matiere (
    id       BIGSERIAL    PRIMARY KEY,
    nom      VARCHAR(100) NOT NULL,
    symbole  VARCHAR(20)  NOT NULL,
    couleur  VARCHAR(20)  NOT NULL,

    CONSTRAINT uq_matiere_nom UNIQUE (nom)
);

CREATE TABLE classe_matiere (
    classe_id   BIGINT NOT NULL,
    matiere_id  BIGINT NOT NULL,

    CONSTRAINT pk_classe_matiere PRIMARY KEY (classe_id, matiere_id),
    CONSTRAINT fk_classe_matiere_classe
        FOREIGN KEY (classe_id) REFERENCES classe (id)
        ON DELETE RESTRICT,
    CONSTRAINT fk_classe_matiere_matiere
        FOREIGN KEY (matiere_id) REFERENCES matiere (id)
        ON DELETE RESTRICT
);

CREATE INDEX idx_classe_matiere_matiere ON classe_matiere (matiere_id);

CREATE TABLE chapitre (
    id          BIGSERIAL    PRIMARY KEY,
    titre       VARCHAR(200) NOT NULL,
    ordre       INTEGER      NOT NULL,
    statut      VARCHAR(20)  NOT NULL DEFAULT 'BROUILLON',
    classe_id   BIGINT       NOT NULL,
    matiere_id  BIGINT       NOT NULL,

    CONSTRAINT fk_chapitre_classe_matiere
        FOREIGN KEY (classe_id, matiere_id) REFERENCES classe_matiere (classe_id, matiere_id)
        ON DELETE RESTRICT,
    CONSTRAINT chk_chapitre_ordre  CHECK (ordre > 0),
    CONSTRAINT chk_chapitre_statut CHECK (statut IN ('BROUILLON', 'PUBLIE')),
    CONSTRAINT uq_chapitre_programme_ordre UNIQUE (classe_id, matiere_id, ordre)
);

CREATE INDEX idx_chapitre_classe_matiere ON chapitre (classe_id, matiere_id);
CREATE INDEX idx_chapitre_matiere ON chapitre (matiere_id);
