-- =============================================================================
-- Module : taxonomie (Lot 1/7)
-- Ordre d'exécution : 1er (aucune dépendance)
-- Contenu : systeme_educatif, cycle, classe, matiere, classe_matiere, chapitre
-- Source  : Diagramme de classes UML Savoir+ v2 (toutes les classes retenues)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Table systeme_educatif (ex. Francophone, Anglophone)
-- -----------------------------------------------------------------------------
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

COMMENT ON TABLE systeme_educatif IS 'Système éducatif (Francophone, Anglophone).';
COMMENT ON COLUMN systeme_educatif.code IS 'Code court unique (ex. FR, EN).';
COMMENT ON COLUMN systeme_educatif.langue IS 'Enum Langue : FRANCAIS ou ANGLAIS.';

-- -----------------------------------------------------------------------------
-- 2. Table cycle (ex. Premier cycle, Second cycle, Lower/Upper secondary)
--    Relation : systeme_educatif 1 ◆── 0..* cycle
-- -----------------------------------------------------------------------------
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

COMMENT ON TABLE cycle IS 'Cycle scolaire rattaché à un système éducatif.';

-- -----------------------------------------------------------------------------
-- 3. Table classe (ex. 6e, 3e, Terminale Série C, Form 5, Upper Sixth)
--    Relation : cycle 1 ◆── 0..* classe
--    Note : UNIQUE NULLS NOT DISTINCT (PostgreSQL 15+) empêche deux classes
--           homonymes sans série (serie IS NULL) dans le même cycle.
-- -----------------------------------------------------------------------------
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

COMMENT ON TABLE classe IS 'Classe scolaire (avec série facultative) rattachée à un cycle.';

-- -----------------------------------------------------------------------------
-- 4. Table matiere (ex. Mathématiques, Physique-Chimie, SVT, Français)
--    Partagée entre plusieurs classes via la table de liaison classe_matiere.
-- -----------------------------------------------------------------------------
CREATE TABLE matiere (
    id       BIGSERIAL    PRIMARY KEY,
    nom      VARCHAR(100) NOT NULL,
    symbole  VARCHAR(20)  NOT NULL,
    couleur  VARCHAR(20)  NOT NULL,

    CONSTRAINT uq_matiere_nom UNIQUE (nom)
);

COMMENT ON TABLE matiere IS 'Matière enseignée, partageable entre plusieurs classes.';
COMMENT ON COLUMN matiere.couleur IS 'Code couleur hexadécimal pour l''interface (ex. #2563EB).';

-- -----------------------------------------------------------------------------
-- 5. Table classe_matiere (table de liaison N-N entre classe et matiere)
--    Relation : classe 1..* ── 0..* matiere (enseigne)
--    Clé primaire composite : (classe_id, matiere_id).
-- -----------------------------------------------------------------------------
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

COMMENT ON TABLE classe_matiere IS 'Association N-N indiquant quelles matières sont enseignées dans chaque classe.';

-- -----------------------------------------------------------------------------
-- 6. Table chapitre (ex. Fonctions numériques, Circuits électriques)
--    Relations :
--      - matiere 1 ◆── 0..* chapitre
--      - classe  1 ─── 0..* chapitre (programme)
--    Intégrité métier : la clé étrangère composite (classe_id, matiere_id)
--    garantit que le couple existe bien dans classe_matiere.
-- -----------------------------------------------------------------------------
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

COMMENT ON TABLE chapitre IS 'Chapitre d''une matière au programme d''une classe donnée.';
COMMENT ON COLUMN chapitre.statut IS 'Enum StatutChapitre : BROUILLON ou PUBLIE.';
