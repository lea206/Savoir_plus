# Base de données (PostgreSQL)

Ordre d'exécution :

1. `creer_base.sql`, une seule fois
2. les scripts de `schema/`, dans l'ordre des numéros
3. les scripts de `donnees/`, dans l'ordre des numéros

Les scripts SQL font foi : Spring ne crée pas les tables, il vérifie seulement qu'elles correspondent aux entités (`ddl-auto=validate`).
Chaque table n'est modifiée que par le module qui la possède.
