# Maquettes du module catalogue (écrans 07 à 12) — Fonkeu

Branche : `Binome-Fonkeu` · Module : `catalogue` · Écrans : **07, 08, 09, 10, 11, 12**
Référence : fiche « Fonkeu : module catalogue » de `docs/Repartition_et_guide_Git.tex` (« Livrer ses maquettes Figma » : mobile et desktop dans `mobile/` et `desktop/`, noms commençant par le numéro de l'écran).

## Origine des images et lien Figma

Conformément au guide (« Déposez le lien Figma **ou** les exports »), ce dossier contient les **exports PNG** des maquettes officielles de référence du dépôt :

- **Ordinateur (`desktop/`)** : `docs/Savoir_plus_Maquettes_ordinateur.pdf`, **pages 13 à 21**.
  Chaque page PDF contient une capture Figma complète à **2160 × 1350 px**, soit exactement le cadre Figma **1440 × 900 px** à l'échelle 1,5 (ratio 16:10 conservé).
- **Mobile (`mobile/`)** : `docs/Savoir_plus_Maquettes_mobiles-5.pdf`, **pages 10 à 15**.
  Chaque capture individuelle est extraite à **780 × 1688 px**, soit exactement le cadre Figma **390 × 844 px** à l'échelle 2 (@2x, ratio identique).

Les fichiers ont été extraits directement des images RVB incorporées dans les PDF (sans capture d'écran ni recompression avec perte), une image par cadre Figma. Les pages de « suite » correspondent aux cadres de défilement fournis dans les PDF officiels pour montrer la partie basse de l'écran.

**Lien Figma** : aucun lien Figma propre aux écrans 07–12 n'est fourni dans le dépôt ni dans le guide (seul le fichier Figma général `a1L1Ju1ucDpyMbJ340wPOp` de Kenne, pour les écrans 01 et 06, y figure). Pour ne pas indiquer une adresse inventée, aucun fichier `lien-figma.md` n'est créé : la livraison se fait par les exports PNG ci-dessous. Si un lien Figma dédié est communiqué plus tard par le chef de projet, il pourra être ajouté dans un simple fichier `lien-figma.md`.

## Correspondance écrans ↔ fichiers ↔ routes ↔ API

| Écran | Nom dans la fiche | Fichiers `desktop/` (page PDF ordinateur) | Fichiers `mobile/` (page PDF mobile) | Route élève (connecté) | Route publique (sans connexion) | Endpoint API principal |
|---|---|---|---|---|---|---|
| **07** | Exploration | `07-exploration.png` (p. 13)<br>`07-exploration-suite.png` (p. 14) | `07-exploration.png`<br>`07-exploration-suite-1.png`<br>`07-exploration-suite-2.png`<br>(p. 10, 3 cadres) | `/eleve/exploration` | `/catalogue/exploration` (et `/catalogue` → redirection) | `GET /api/catalogue/exploration` |
| **08** | Systèmes | `08-systemes.png` (p. 15) | `08-systemes.png`<br>`08-systemes-suite.png`<br>(p. 11, 2 cadres) | `/eleve/systemes` | `/catalogue/systemes` | `GET /api/catalogue/systemes` |
| **09** | Classes (cycle et classe) | `09-classes.png` (p. 16) | `09-classes.png`<br>`09-classes-suite.png`<br>(p. 12, 2 cadres) | `/eleve/systemes/:systemeId/classes` | `/catalogue/systemes/:systemeId/classes` | `GET /api/catalogue/systemes/{systemeId}/classes` (cycles : `GET /api/catalogue/systemes/{systemeId}/cycles`) |
| **10** | Matières | `10-matieres.png` (p. 17) | `10-matieres.png`<br>`10-matieres-suite-1.png`<br>`10-matieres-suite-2.png`<br>(p. 13, 3 cadres) | `/eleve/classes/:classeId/matieres` | `/catalogue/classes/:classeId/matieres` | `GET /api/catalogue/classes/{classeId}/matieres` |
| **11** | Chapitres | `11-chapitres.png` (p. 18)<br>`11-chapitres-suite.png` (p. 19) | `11-chapitres.png`<br>`11-chapitres-suite-1.png`<br>`11-chapitres-suite-2.png`<br>(p. 14, 3 cadres) | `/eleve/matieres/:matiereId/chapitres` (avec `?classe=...` conseillé) | `/catalogue/matieres/:matiereId/chapitres` (avec `?classe=...`) | `GET /api/catalogue/matieres/{matiereId}/chapitres?classe={classeId}` |
| **12** | Vidéos du chapitre | `12-lecons-chapitre.png` (p. 20)<br>`12-lecons-chapitre-suite.png` (p. 21) | `12-lecons-chapitre.png`<br>`12-lecons-chapitre-suite-1.png`<br>`12-lecons-chapitre-suite-2.png`<br>(p. 15, 3 cadres) | `/eleve/chapitres/:chapitreId/lecons` | `/catalogue/chapitres/:chapitreId/lecons` | `GET /api/catalogue/chapitres/{chapitreId}/lecons` |

Routes complémentaires :
- `/eleve/catalogue` redirige vers `/eleve/exploration` (les pages de lecture de Mvesso-André contiennent des liens fixes vers `/eleve/catalogue`).

## Listes publiques fournies à l'inscription (Abondo)

Toutes les routes `GET /api/catalogue/**` sont **publiques en lecture seule** (déjà autorisées dans `ConfigurationSecurite`) :

- `GET /api/catalogue/systemes` : liste publique des systèmes éducatifs actifs (`id`, `code`, `nom`, `nombreCycles`, `nombreClasses`, `nombreLecons`…).
- `GET /api/catalogue/systemes/{systemeId}/cycles` : cycles actifs d'un système (`id`, `nom`, `ordre`…).
- `GET /api/catalogue/cycles/{cycleId}/classes` : classes actives d'un cycle actif (404 si le cycle ou son système est inactif/introuvable).
- `GET /api/catalogue/classes` : liste publique de toutes les classes des cycles et systèmes actifs. Chaque élément possède notamment `{ id, nom }` où `nom` est directement affichable dans le menu déroulant de l'inscription (`"3e"`, `"Première C"`, `"Terminale C"`, `"Terminale D"`, `"Form 5"`, `"Upper Sixth Science"`).
- Côté front-end, la fonction `lireToutesLesClasses()` de `frontend/src/modules/catalogue/api.ts` est prête à l'emploi pour remplacer `tempClasses.ts` dans `PageInscription` (module d'Abondo).

## Règles visibles sur les écrans

- **Seules les leçons publiées** (`statut = 'PUBLIEE'`) sont affichées et comptées, uniquement dans les **chapitres publiés** (`statut = 'PUBLIE'`), des **cycles actifs** et des **systèmes éducatifs actifs**. Un chapitre ou une classe non publié/inactif renvoie **404** (jamais une page vide ni une erreur 500).
- **Sans connexion** : tout le catalogue est navigable en lecture seule (`/catalogue/...` ou API sans jeton) ; les badges et barres de progression personnelle et « Ma classe » / « Ton système » n'apparaissent pas (sur l'écran 11, le visiteur voit simplement le nombre de leçons de chaque chapitre).
- **Avec connexion (jeton JWT)** : « Ma classe », « Ton système », les pourcentages et barres de progression (matière, chapitre, leçon) et les états de chapitre (`Terminé`, `En cours`, `Pas commencé`) sont calculés pour l'élève. Sur l'écran 11, le bouton « Reprendre le chapitre X » ouvre le premier chapitre `En cours` (s'il existe).
- **Fil d'Ariane et barre des 5 étapes** sur les écrans 08 à 12 pour remonter ou redescendre librement dans le parcours système → cycle/classe → matière → chapitre → leçons ; sur mobile la barre se réduit aux 5 pastilles numérotées comme sur les maquettes mobiles.
- **Écran 12** : onglets `Toutes (n)`, `Gratuites (n)`, `Abonnés (n)` et tri `Ordre du programme`, `Plus récentes`, `Plus vues`, `Titre A–Z` fonctionnent instantanément côté navigateur. « Tout regarder » ouvre la lecture de la première leçon publiée du chapitre (route protégée `/eleve/lecons/:id/lecture`, donc renvoi à la connexion pour un visiteur). « Ajouter le chapitre » affiche une note explicative tant que le service « À regarder plus tard » de Kotchap n'est pas livré.
