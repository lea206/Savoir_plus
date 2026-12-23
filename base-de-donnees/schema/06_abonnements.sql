-- =============================================================================
-- Module : abonnements (Lot 6/7)
-- Ordre d'exécution : 6e (après 02_auth)
-- Contenu : formule, abonnement, paiement
-- Source  : Diagramme de classes UML Savoir+ v2 (toutes les classes retenues)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Table formule (offres d'abonnement administrables)
--    Relation : formule 1 ── 0..* abonnement
-- -----------------------------------------------------------------------------
CREATE TABLE formule (
    id          BIGSERIAL    PRIMARY KEY,
    nom         VARCHAR(100) NOT NULL,
    prix        INTEGER      NOT NULL,
    duree_mois  INTEGER      NOT NULL,
    avantages   TEXT[]       NOT NULL DEFAULT '{}',
    active      BOOLEAN      NOT NULL DEFAULT TRUE,

    CONSTRAINT uq_formule_nom   UNIQUE (nom),
    CONSTRAINT chk_formule_prix CHECK (prix > 0),
    CONSTRAINT chk_formule_duree CHECK (duree_mois > 0)
);

COMMENT ON TABLE formule IS 'Offre tarifaire d''abonnement (ex. Mensuel, Trimestriel, Annuel).';
COMMENT ON COLUMN formule.prix IS 'Prix en FCFA (entier).';

-- -----------------------------------------------------------------------------
-- 2. Table abonnement
--    Relations :
--      - utilisateur 1 ── 0..* abonnement (souscrit)
--      - formule     1 ── 0..* abonnement
--    RG-14 : actif seulement après paiement confirmé ; résilié reste valable
--            jusqu'à date_fin.
-- -----------------------------------------------------------------------------
CREATE TABLE abonnement (
    id                   BIGSERIAL   PRIMARY KEY,
    montant              INTEGER     NOT NULL,
    date_debut           DATE        NOT NULL,
    date_fin             DATE        NOT NULL,
    statut               VARCHAR(20) NOT NULL DEFAULT 'EN_ATTENTE',
    renouvellement_auto  BOOLEAN     NOT NULL DEFAULT FALSE,
    formule_id           BIGINT      NOT NULL,
    utilisateur_id       BIGINT      NOT NULL,

    CONSTRAINT fk_abonnement_formule
        FOREIGN KEY (formule_id) REFERENCES formule (id)
        ON DELETE RESTRICT,
    CONSTRAINT fk_abonnement_utilisateur
        FOREIGN KEY (utilisateur_id) REFERENCES utilisateur (id)
        ON DELETE RESTRICT,
    CONSTRAINT chk_abonnement_montant CHECK (montant >= 0),
    CONSTRAINT chk_abonnement_dates   CHECK (date_fin >= date_debut),
    CONSTRAINT chk_abonnement_statut  CHECK (statut IN ('EN_ATTENTE', 'ACTIF', 'RESILIE', 'EXPIRE'))
);

CREATE INDEX idx_abonnement_utilisateur_statut ON abonnement (utilisateur_id, statut);
CREATE INDEX idx_abonnement_formule            ON abonnement (formule_id);

COMMENT ON TABLE abonnement IS 'Souscription d''un élève à une formule d''abonnement.';
COMMENT ON COLUMN abonnement.montant IS 'Montant figé lors de la souscription (en FCFA).';
COMMENT ON COLUMN abonnement.statut IS 'Enum StatutAbonnement : EN_ATTENTE, ACTIF, RESILIE ou EXPIRE.';

-- -----------------------------------------------------------------------------
-- 3. Table paiement (simulation Mobile Money — RG-15)
--    Relation : abonnement 1 ◆── 0..* paiement
--    (0..* pour permettre un abonnement EN_ATTENTE avant le premier paiement.)
-- -----------------------------------------------------------------------------
CREATE TABLE paiement (
    id                   BIGSERIAL    PRIMARY KEY,
    montant              INTEGER      NOT NULL,
    date_paiement        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    operateur            VARCHAR(20)  NOT NULL,
    numero_mobile_money  VARCHAR(30)  NOT NULL,
    reference            VARCHAR(100) NOT NULL,
    statut               VARCHAR(20)  NOT NULL DEFAULT 'EN_ATTENTE',
    abonnement_id        BIGINT       NOT NULL,

    CONSTRAINT uq_paiement_reference UNIQUE (reference),
    CONSTRAINT fk_paiement_abonnement
        FOREIGN KEY (abonnement_id) REFERENCES abonnement (id)
        ON DELETE RESTRICT,
    CONSTRAINT chk_paiement_montant   CHECK (montant > 0),
    CONSTRAINT chk_paiement_operateur CHECK (operateur IN ('ORANGE_MONEY', 'MTN_MOMO')),
    CONSTRAINT chk_paiement_statut    CHECK (statut IN ('EN_ATTENTE', 'REUSSI', 'ECHOUE'))
);

CREATE INDEX idx_paiement_abonnement ON paiement (abonnement_id);
CREATE INDEX idx_paiement_statut     ON paiement (statut);

COMMENT ON TABLE paiement IS 'Paiement Mobile Money simulé (aucune donnée bancaire réelle — RG-15).';
COMMENT ON COLUMN paiement.reference IS 'Référence fictive unique de la transaction.';
