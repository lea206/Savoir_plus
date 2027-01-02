// Textes du module catalogue en français et en anglais (comme textesTableau.ts d'accueil).
import type { Langue } from '@/src/socle/langue/langue';

const fr = {
  navigationCatalogue: 'Navigation du catalogue',
  explorer: 'Explorer',
  systemesMenu: 'Systèmes',
  monEspace: 'Mon espace',
  connexion: 'Se connecter',
  inscription: 'Créer un compte',

  etapes: ['Système', 'Cycle et classe', 'Matière', 'Chapitre', 'Leçons'],
  parcoursEtapes: 'Étapes pour aller du système éducatif à la leçon',

  chargement: 'Chargement du catalogue…',
  erreurTitre: "Le catalogue n'a pas pu être chargé",
  contenuIntrouvable: "Ce contenu est introuvable ou n'est pas publié.",
  reessayer: 'Réessayer',
  reinitialiserFiltre: 'Réinitialiser le filtre',

  matieres: 'matières',
  lecons: 'leçons',
  chapitres: 'chapitres',
  cycles: 'cycles',
  classes: 'classes',
  nbLecons: (n: number) => `${n} ${n === 1 ? 'leçon' : 'leçons'}`,
  leconsTerminees: (faites: number, total: number) => `${faites} / ${total} ${total === 1 ? 'leçon' : 'leçons'}`,
  nbMatieres: (n: number) => `${n} ${n === 1 ? 'matière' : 'matières'}`,
  nbChapitres: (n: number) => `${n} ${n === 1 ? 'chapitre' : 'chapitres'}`,
  nbCycles: (n: number) => `${n} ${n === 1 ? 'cycle' : 'cycles'}`,
  nbClasses: (n: number) => `${n} ${n === 1 ? 'classe' : 'classes'}`,

  // Écran 07 : Exploration
  explorationTitre: 'Explorer les contenus',
  explorationSousTitre: "Choisis un niveau pour descendre jusqu'à la leçon : système, cycle, classe, matière, chapitre.",
  raccourci: 'Raccourci',
  toutLeCatalogue: 'Tout le catalogue',
  maClasse: 'Ma classe',
  maClasseTitre: (nom: string) => `Ma classe : ${nom}`,
  maClasseDetail: (systeme: string, cycle: string, nbMatieres: number, nbLecons: number) =>
    `${systeme} · ${cycle} · ${nbMatieres} ${nbMatieres === 1 ? 'matière' : 'matières'}, ${nbLecons} ${nbLecons === 1 ? 'leçon' : 'leçons'}`,
  maClasseVisiteurDesc: 'Choisis ta classe pour retrouver directement ses matières, ses chapitres et ses leçons.',
  choisirMaClasse: 'Choisir ma classe',
  parcourirSysteme: 'Parcourir par système éducatif',
  parcourirSystemeDesc: 'Explore les autres classes et cycles, francophones ou anglophones.',
  matieresPopulairesEn: (nom: string) => `Matières populaires en ${nom}`,
  matieresPopulaires: 'Matières populaires',
  leconsPlusVues: 'Leçons les plus vues',
  rechercher: 'Rechercher',
  aucuneMatierePopulaire: 'Aucune matière avec des leçons publiées pour le moment.',
  aucuneLeconPubliee: 'Aucune leçon publiée pour le moment.',

  // Écran 08 : Systèmes
  arianeSysteme: 'Système éducatif',
  choisirSysteme: 'Choisis un système éducatif',
  choisirSystemeDesc: 'Les contenus sont organisés selon les deux systèmes du Cameroun.',
  tonSysteme: 'Ton système',
  systemeFrancophone: 'Système francophone',
  systemeAnglophone: 'Anglophone system',
  descSystemeFr: 'Premier cycle (6e à 3e) et second cycle (Seconde à Terminale), séries A, C, D.',
  descSystemeEn: 'First cycle (Form 1 to Form 5) and second cycle (Lower and Upper Sixth).',
  aucunSysteme: 'Aucun système éducatif actif pour le moment.',

  // Écran 09 : Cycle et classe
  choisirCycleClasse: 'Choisis ton cycle et ta classe',
  cycleEtClasse: 'Cycle et classe',
  maClasseBadge: 'Ma classe',
  toutesSeries: 'Toutes',
  serieLabel: 'Filtrer par série',
  aucuneClasseSysteme: 'Aucune classe active dans ce système pour le moment.',
  aucuneClasseFiltre: 'Aucune classe ne correspond à ce filtre de série.',

  // Écran 10 : Matières
  matieresDe: (nom: string) => `Matières de ${nom}`,
  filtrerMatieres: 'Filtrer les matières',
  aucuneMatiereClasse: 'Aucune matière au programme de cette classe pour le moment.',
  aucuneMatiereFiltre: 'Aucune matière ne correspond à ta recherche.',

  // Écran 11 : Chapitres
  chapitresTitre: 'Chapitres',
  chapitreLabel: 'Chapitre',
  programmeOfficiel: 'Programme officiel MINESEC',
  duProgrammeRegarde: 'du programme regardé',
  reprendreChapitre: (ordre: number) => `Reprendre le chapitre ${ordre}`,
  filtrerChapitres: 'Filtrer les chapitres',
  titreChapitre: (ordre: number, titre: string) => `Chapitre ${ordre} — ${titre}`,
  termine: 'Terminé',
  enCours: 'En cours',
  pasCommence: 'Pas commencé',
  aucunChapitre: 'Aucun chapitre publié dans cette matière pour le moment.',
  aucunChapitreFiltre: 'Aucun chapitre ne correspond à ta recherche.',

  // Écran 12 : Vidéos du chapitre
  ajouterLeChapitre: 'Ajouter le chapitre',
  ajouterIndisponibleNote:
    "L'ajout du chapitre à « À regarder plus tard » n'est pas encore disponible : le service des listes est en cours de livraison.",
  toutRegarder: 'Tout regarder',
  deVideo: 'de vidéo',
  toutesLecons: 'Toutes',
  gratuites: 'Gratuites',
  abonnes: 'Abonnés',
  triLabel: 'Trier les leçons',
  triCourt: 'Trier',
  triProgramme: 'Ordre du programme',
  triRecent: 'Plus récentes',
  triVues: 'Plus vues',
  triTitre: 'Titre A–Z',
  aucuneLeconChapitre: 'Aucune leçon publiée dans ce chapitre pour le moment.',
  aucuneLeconCategorie: 'Aucune leçon dans cette catégorie.',
  voirToutesLesLecons: 'Voir toutes les leçons',
  chapitreCourt: (ordre: number, titre: string) => `Ch. ${ordre} ${titre}`,
};

const en: typeof fr = {
  navigationCatalogue: 'Catalogue navigation',
  explorer: 'Explore',
  systemesMenu: 'Systems',
  monEspace: 'My space',
  connexion: 'Log in',
  inscription: 'Sign up',

  etapes: ['System', 'Cycle & class', 'Subject', 'Chapter', 'Lessons'],
  parcoursEtapes: 'Steps from the education system down to a lesson',

  chargement: 'Loading catalogue…',
  erreurTitre: 'The catalogue could not be loaded',
  contenuIntrouvable: 'This content could not be found or is not published.',
  reessayer: 'Try again',
  reinitialiserFiltre: 'Reset filter',

  matieres: 'subjects',
  lecons: 'lessons',
  chapitres: 'chapters',
  cycles: 'cycles',
  classes: 'classes',
  nbLecons: (n) => `${n} ${n === 1 ? 'lesson' : 'lessons'}`,
  leconsTerminees: (faites, total) => `${faites} / ${total} ${total === 1 ? 'lesson' : 'lessons'}`,
  nbMatieres: (n) => `${n} ${n === 1 ? 'subject' : 'subjects'}`,
  nbChapitres: (n) => `${n} ${n === 1 ? 'chapter' : 'chapters'}`,
  nbCycles: (n) => `${n} ${n === 1 ? 'cycle' : 'cycles'}`,
  nbClasses: (n) => `${n} ${n === 1 ? 'class' : 'classes'}`,

  explorationTitre: 'Explore content',
  explorationSousTitre: 'Pick a level to drill down to a lesson: system, cycle, class, subject, chapter.',
  raccourci: 'Shortcut',
  toutLeCatalogue: 'Full catalogue',
  maClasse: 'My class',
  maClasseTitre: (nom) => `My class: ${nom}`,
  maClasseDetail: (systeme, cycle, nbMatieres, nbLecons) =>
    `${systeme} · ${cycle} · ${nbMatieres} ${nbMatieres === 1 ? 'subject' : 'subjects'}, ${nbLecons} ${nbLecons === 1 ? 'lesson' : 'lessons'}`,
  maClasseVisiteurDesc: 'Choose your class to jump straight to its subjects, chapters and lessons.',
  choisirMaClasse: 'Choose my class',
  parcourirSysteme: 'Browse by education system',
  parcourirSystemeDesc: 'Explore other French-speaking or English-speaking classes and cycles.',
  matieresPopulairesEn: (nom) => `Popular subjects in ${nom}`,
  matieresPopulaires: 'Popular subjects',
  leconsPlusVues: 'Most viewed lessons',
  rechercher: 'Search',
  aucuneMatierePopulaire: 'No subject has published lessons yet.',
  aucuneLeconPubliee: 'No lesson has been published yet.',

  arianeSysteme: 'Education system',
  choisirSysteme: 'Choose an education system',
  choisirSystemeDesc: "Content is organised according to Cameroon's two education systems.",
  tonSysteme: 'Your system',
  systemeFrancophone: 'French-speaking system',
  systemeAnglophone: 'Anglophone system',
  descSystemeFr: 'First cycle (6e to 3e) and second cycle (Seconde to Terminale), series A, C, D.',
  descSystemeEn: 'First cycle (Form 1 to Form 5) and second cycle (Lower and Upper Sixth).',
  aucunSysteme: 'No active education system right now.',

  choisirCycleClasse: 'Choose your cycle and class',
  cycleEtClasse: 'Cycle and class',
  maClasseBadge: 'My class',
  toutesSeries: 'All',
  serieLabel: 'Filter by series',
  aucuneClasseSysteme: 'No active class in this system yet.',
  aucuneClasseFiltre: 'No class matches this series filter.',

  matieresDe: (nom) => `Subjects in ${nom}`,
  filtrerMatieres: 'Filter subjects',
  aucuneMatiereClasse: 'No subject in this class syllabus yet.',
  aucuneMatiereFiltre: 'No subject matches your search.',

  chapitresTitre: 'Chapters',
  chapitreLabel: 'Chapter',
  programmeOfficiel: 'Official syllabus',
  duProgrammeRegarde: 'of the syllabus watched',
  reprendreChapitre: (ordre) => `Resume chapter ${ordre}`,
  filtrerChapitres: 'Filter chapters',
  titreChapitre: (ordre, titre) => `Chapter ${ordre} — ${titre}`,
  termine: 'Completed',
  enCours: 'In progress',
  pasCommence: 'Not started',
  aucunChapitre: 'No chapter published in this subject yet.',
  aucunChapitreFiltre: 'No chapter matches your search.',

  ajouterLeChapitre: 'Add chapter',
  ajouterIndisponibleNote:
    'Adding this chapter to "Watch later" is not available yet: the lists service is still being delivered.',
  toutRegarder: 'Watch all',
  deVideo: 'of video',
  toutesLecons: 'All',
  gratuites: 'Free',
  abonnes: 'Subscribers',
  triLabel: 'Sort lessons',
  triCourt: 'Sort',
  triProgramme: 'Syllabus order',
  triRecent: 'Newest first',
  triVues: 'Most viewed',
  triTitre: 'Title A–Z',
  aucuneLeconChapitre: 'No lesson published in this chapter yet.',
  aucuneLeconCategorie: 'No lesson in this category.',
  voirToutesLesLecons: 'See all lessons',
  chapitreCourt: (ordre, titre) => `Ch. ${ordre} ${titre}`,
};

export const textesCatalogue: Record<Langue, typeof fr> = { fr, en };

type Textes = typeof fr;

export function titreSysteme(systeme: { code: string; nom: string }, t: Textes): string {
  if (systeme.code === 'FR') return t.systemeFrancophone;
  if (systeme.code === 'EN') return t.systemeAnglophone;
  return systeme.nom;
}

export function descriptionSysteme(systeme: { code: string }, t: Textes): string {
  if (systeme.code === 'FR') return t.descSystemeFr;
  if (systeme.code === 'EN') return t.descSystemeEn;
  return '';
}

/** 7140 secondes → « 1 h 59 » (comme sur la maquette « 1h 59 de vidéo ») ; moins d'une heure → « 25 min ». */
export function formaterDureeTotale(secondes: number): string {
  const minutes = Math.max(0, Math.floor(secondes / 60));
  const heures = Math.floor(minutes / 60);
  return heures > 0
    ? `${heures} h ${String(minutes % 60).padStart(2, '0')}`
    : `${minutes} min`;
}

/** Couleur de fond douce à partir de la couleur hexadécimale de la matière (s'adapte au thème clair ou sombre). */
export function fondCouleur(couleur?: string): string | undefined {
  return couleur ? `color-mix(in srgb, ${couleur} 14%, var(--surface))` : undefined;
}
