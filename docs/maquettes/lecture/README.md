# Maquettes du module `lecture` (Mvesso-André)

Les écrans de référence proviennent de `docs/Savoir_plus_Maquettes_mobiles-5.pdf` :

- **Écran 13** (`page 16`) : *Détails d'une leçon* — route `/eleve/lecons/:leconId`
- **Écran 14** (`page 17`) : *Lecture vidéo et commentaires* — route `/eleve/lecons/:leconId/lecture`

## Adaptation PC & responsive

Bien que les maquettes d'origine soient au format téléphone (390 × 844), les deux pages ont été développées en **priorité pour ordinateur (PC)** tout en restant responsives jusqu'à 360 px :

- **Sur PC (`lg:` ≥ 1024 px)** : disposition en deux colonnes (`8 / 12` pour le contenu principal ou le lecteur vidéo + onglets, `4 / 12` pour la colonne latérale fixe avec actions rapides, enseignant, ressources et liste des leçons du chapitre).
- **Sur tablette et mobile** : empilement vertical fluide, boutons d'action accessibles sous la carte principale et barre d'onglets scrollable horizontalement.
