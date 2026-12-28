# Base de données PostgreSQL — Savoir+

Cette base de données implémente **l'intégralité du diagramme de classes UML v2** de Savoir+ (**24 classes UML → 23 tables PostgreSQL**).

## 1. Comment passer du diagramme de classes aux 23 tables

- **24 classes UML** au départ
- **− 2 classes** : `Eleve` et `Administrateur` sont fusionnées dans une seule table **`utilisateur`** (stratégie **Single Table**, discriminée par `role` = `'ELEVE'` ou `'ADMIN'`)
- **+ 1 table** : la relation `N–N` entre `Classe` et `Matiere` crée la table de liaison **`classe_matiere`**
- **= 23 tables PostgreSQL**

## 2. Ordre d'exécution

1. `creer_base.sql` (une seule fois, en tant que `postgres`, pour créer le rôle `savoirplus` et la base `savoirplus`)
2. Tous les scripts de `schema/`, dans l'ordre `01` → `07`
3. Tous les scripts de `donnees/`, dans l'ordre `01` → `07`

| Lot | Fichier | Dépend de | Tables |
| :---: | :--- | :--- | :--- |
| 1 | `01_taxonomie.sql` | aucune | `systeme_educatif`, `cycle`, `classe`, `matiere`, `classe_matiere`, `chapitre` |
| 2 | `02_auth.sql` | `01` | `utilisateur`, `jeton_reinitialisation` |
| 3 | `03_gestion_lecons.sql` | `01`, `02` | `enseignant`, `lecon`, `fichier_joint`, `partie_video`, `version_video` |
| 4 | `04_lecture.sql` | `02`, `03` | `progression`, `j_aime`, `commentaire` |
| 5 | `05_recherche_liste.sql` | `02`, `03` | `a_regarder_plus_tard` |
| 6 | `06_abonnements.sql` | `02` | `formule`, `abonnement`, `paiement` |
| 7 | `07_pilotage.sql` | `02`, `03`, `04` | `signalement`, `historique_modification`, `parametres_plateforme` |

> Les scripts SQL font foi : Spring Boot ne crée pas les tables (`ddl-auto=validate`), il vérifie seulement qu'elles correspondent aux entités JPA.

## 3. Choix techniques à connaître pour la reconstruire seul

- **Énumérations (`<<enumeration>>`)** : traduites en `VARCHAR(...) NOT NULL CHECK (col IN (...))` (plus simple à faire évoluer qu'un `ENUM` natif, compatible `@Enumerated(EnumType.STRING)` dans Hibernate).
- **Listes (`String [0..*]`)** : traduites en `TEXT[]` (`mots_cles`, `objectifs`, `avantages`) avec un index `GIN` sur `lecon.mots_cles`.
- **Clés primaires composites** : `classe_matiere(classe_id, matiere_id)`, `progression(utilisateur_id, lecon_id)`, `j_aime(utilisateur_id, lecon_id)`, `a_regarder_plus_tard(utilisateur_id, lecon_id)`.
- **Clé étrangère composite** : `chapitre(classe_id, matiere_id)` référence `classe_matiere(classe_id, matiere_id)` afin d'interdire un chapitre sur une matière non enseignée dans cette classe.
- **Unicité avec `NULL`** : `UNIQUE NULLS NOT DISTINCT (cycle_id, nom, serie)` sur `classe` (PostgreSQL 15+).
- **Singleton** : `parametres_plateforme.id` est bloqué à `1` via `CHECK (id = 1)`.
- **Séquences après `INSERT`** : chaque script `donnees/*.sql` se termine par `setval(...)` pour éviter les collisions d'ID lors des futurs `INSERT` de Spring Boot.
- **Politique `ON DELETE`** : `RESTRICT` pour protéger les données métier (taxonomie, leçons créées, abonnements, paiements), `CASCADE` pour les dépendants techniques (fichiers joints, parties vidéo, versions vidéo, likes, progression, jetons).

## 4. Comptes de démonstration (local uniquement)

| Courriel | Mot de passe | Rôle | Classe |
| :--- | :--- | :--- | :--- |
| `admin@savoirplus.cm` | `Admin2026!` | `ADMIN` | — |
| `eleve.gratuit@savoirplus.cm` | `Eleve2026!` | `ELEVE` | Terminale Série C |
| `eleve.abonne@savoirplus.cm` | `Eleve2026!` | `ELEVE` | Terminale Série C (abonnement `ACTIF`) |
| `eleve.3e@savoirplus.cm` | `Eleve2026!` | `ELEVE` | 3e |

*(Les mots de passe sont stockés hachés en BCrypt `$2a$10$` dans `donnees/02_auth.sql`.)*

## 5. Compatibilité

Testé sur PostgreSQL 18 (local) et compatible PostgreSQL 16 (workflow CI GitHub Actions).
