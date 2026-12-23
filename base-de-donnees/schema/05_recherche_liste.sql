-- =============================================================================
-- Module : recherche-liste (Lot 5/7)
-- Ordre d'exécution : 5e (après 02_auth et 03_gestion_lecons)
-- Contenu : a_regarder_plus_tard
-- Source  : Diagramme de classes UML Savoir+ v2 (toutes les classes retenues)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Table a_regarder_plus_tard (liste personnelle — RG-8)
--    Clé primaire composite : (utilisateur_id, lecon_id) — pas de doublon.
-- -----------------------------------------------------------------------------
CREATE TABLE a_regarder_plus_tard (
    utilisateur_id  BIGINT      NOT NULL,
    lecon_id        BIGINT      NOT NULL,
    date_ajout      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_a_regarder_plus_tard PRIMARY KEY (utilisateur_id, lecon_id),
    CONSTRAINT fk_arpt_utilisateur
        FOREIGN KEY (utilisateur_id) REFERENCES utilisateur (id)
        ON DELETE CASCADE,
    CONSTRAINT fk_arpt_lecon
        FOREIGN KEY (lecon_id) REFERENCES lecon (id)
        ON DELETE CASCADE
);

CREATE INDEX idx_arpt_lecon ON a_regarder_plus_tard (lecon_id);

COMMENT ON TABLE a_regarder_plus_tard IS 'Leçons enregistrées par un élève pour les regarder plus tard.';
