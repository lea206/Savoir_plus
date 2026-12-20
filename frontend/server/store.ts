import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  Abonnement,
  Chapitre,
  Classe,
  Commentaire,
  Cycle,
  FormuleAbonnement,
  Lecon,
  LeconEnrichie,
  Matiere,
  Paiement,
  Progression,
  SystemeEducatif,
  UserPublic,
  UserRole,
} from '../src/types.ts';

export interface UserRecord {
  id: string;
  nom: string;
  prenom: string;
  courriel: string;
  passwordHash: string;
  role: UserRole;
  actif: boolean;
  classeId: string;
  dateInscription: string;
}

export interface LikeRecord {
  userId: string;
  leconId: string;
  date: string;
}

export interface WatchLaterRecord {
  userId: string;
  leconId: string;
  dateAjout: string;
}

export interface DatabaseState {
  seedVersion: number;
  systemes: SystemeEducatif[];
  cycles: Cycle[];
  classes: Classe[];
  matieres: Matiere[];
  chapitres: Chapitre[];
  lecons: Lecon[];
  users: UserRecord[];
  commentaires: Commentaire[];
  jaimes: LikeRecord[];
  aRegarderPlusTard: WatchLaterRecord[];
  progressions: Progression[];
  formules: FormuleAbonnement[];
  abonnements: Abonnement[];
  paiements: Paiement[];
}

const CURRENT_SEED_VERSION = 4;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function createInitialState(): DatabaseState {
  const now = new Date();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 86400_000).toISOString();

  const systemes: SystemeEducatif[] = [
    { id: 'sys-fr', nom: 'Francophone' },
    { id: 'sys-en', nom: 'Anglophone' },
  ];

  const cycles: Cycle[] = [
    { id: 'cyc-fr-1', nom: 'Premier cycle', ordre: 1, systemeId: 'sys-fr' },
    { id: 'cyc-fr-2', nom: 'Second cycle', ordre: 2, systemeId: 'sys-fr' },
    { id: 'cyc-en-1', nom: 'First Cycle', ordre: 1, systemeId: 'sys-en' },
    { id: 'cyc-en-2', nom: 'Second Cycle', ordre: 2, systemeId: 'sys-en' },
  ];

  const classes: Classe[] = [
    // Francophone Premier cycle (6e à 3e)
    { id: 'cls-6e', nom: '6e', ordre: 1, cycleId: 'cyc-fr-1' },
    { id: 'cls-5e', nom: '5e', ordre: 2, cycleId: 'cyc-fr-1' },
    { id: 'cls-4e', nom: '4e', ordre: 3, cycleId: 'cyc-fr-1' },
    { id: 'cls-3e', nom: '3e', ordre: 4, cycleId: 'cyc-fr-1' },
    // Francophone Second cycle (2nde à Terminale)
    { id: 'cls-2nde', nom: '2nde', ordre: 5, cycleId: 'cyc-fr-2' },
    { id: 'cls-1ere', nom: '1ère', ordre: 6, cycleId: 'cyc-fr-2' },
    { id: 'cls-tle', nom: 'Terminale', ordre: 7, cycleId: 'cyc-fr-2' },
    // Anglophone First Cycle (Form 1 à Form 5)
    { id: 'cls-f1', nom: 'Form 1', ordre: 8, cycleId: 'cyc-en-1' },
    { id: 'cls-f2', nom: 'Form 2', ordre: 9, cycleId: 'cyc-en-1' },
    { id: 'cls-f3', nom: 'Form 3', ordre: 10, cycleId: 'cyc-en-1' },
    { id: 'cls-f4', nom: 'Form 4', ordre: 11, cycleId: 'cyc-en-1' },
    { id: 'cls-f5', nom: 'Form 5', ordre: 12, cycleId: 'cyc-en-1' },
    // Anglophone Second Cycle (Lower Sixth à Upper Sixth)
    { id: 'cls-ls', nom: 'Lower Sixth', ordre: 13, cycleId: 'cyc-en-2' },
    { id: 'cls-us', nom: 'Upper Sixth', ordre: 14, cycleId: 'cyc-en-2' },
  ];

  const matieres: Matiere[] = [
    // Francophone
    { id: 'mat-6e-math', nom: 'Mathématiques', classeId: 'cls-6e' },
    { id: 'mat-6e-fran', nom: 'Français', classeId: 'cls-6e' },
    { id: 'mat-6e-phys', nom: 'Physique', classeId: 'cls-6e' },
    { id: 'mat-5e-math', nom: 'Mathématiques', classeId: 'cls-5e' },
    { id: 'mat-5e-fran', nom: 'Français', classeId: 'cls-5e' },
    { id: 'mat-5e-phys', nom: 'Physique', classeId: 'cls-5e' },
    { id: 'mat-4e-math', nom: 'Mathématiques', classeId: 'cls-4e' },
    { id: 'mat-4e-phys', nom: 'Physique', classeId: 'cls-4e' },
    { id: 'mat-4e-fran', nom: 'Français', classeId: 'cls-4e' },
    { id: 'mat-3e-math', nom: 'Mathématiques', classeId: 'cls-3e' },
    { id: 'mat-3e-phys', nom: 'Physique', classeId: 'cls-3e' },
    { id: 'mat-3e-fran', nom: 'Français', classeId: 'cls-3e' },
    { id: 'mat-2nde-math', nom: 'Mathématiques', classeId: 'cls-2nde' },
    { id: 'mat-2nde-phys', nom: 'Physique', classeId: 'cls-2nde' },
    { id: 'mat-1ere-math', nom: 'Mathématiques', classeId: 'cls-1ere' },
    { id: 'mat-1ere-fran', nom: 'Français', classeId: 'cls-1ere' },
    { id: 'mat-tle-math', nom: 'Mathématiques', classeId: 'cls-tle' },
    { id: 'mat-tle-phys', nom: 'Physique', classeId: 'cls-tle' },
    { id: 'mat-tle-fran', nom: 'Français', classeId: 'cls-tle' },
    // Anglophone
    { id: 'mat-f1-math', nom: 'Mathematics', classeId: 'cls-f1' },
    { id: 'mat-f1-phys', nom: 'Physics', classeId: 'cls-f1' },
    { id: 'mat-f2-math', nom: 'Mathematics', classeId: 'cls-f2' },
    { id: 'mat-f2-eng', nom: 'English Language', classeId: 'cls-f2' },
    { id: 'mat-f3-phys', nom: 'Physics', classeId: 'cls-f3' },
    { id: 'mat-f3-math', nom: 'Mathematics', classeId: 'cls-f3' },
    { id: 'mat-f4-math', nom: 'Mathematics', classeId: 'cls-f4' },
    { id: 'mat-f4-phys', nom: 'Physics', classeId: 'cls-f4' },
    { id: 'mat-f5-math', nom: 'Mathematics', classeId: 'cls-f5' },
    { id: 'mat-f5-phys', nom: 'Physics', classeId: 'cls-f5' },
    { id: 'mat-ls-phys', nom: 'Physics', classeId: 'cls-ls' },
    { id: 'mat-ls-math', nom: 'Mathematics', classeId: 'cls-ls' },
    { id: 'mat-us-math', nom: 'Mathematics', classeId: 'cls-us' },
    { id: 'mat-us-phys', nom: 'Physics', classeId: 'cls-us' },
  ];

  const chapitres: Chapitre[] = [
    // 6e
    { id: 'chap-6e-m1', titre: 'Nombres entiers, décimaux et fractions simples', ordre: 1, matiereId: 'mat-6e-math' },
    { id: 'chap-6e-m2', titre: 'Droites, segments et périmètres', ordre: 2, matiereId: 'mat-6e-math' },
    { id: 'chap-6e-f1', titre: 'Classes grammaticales et accords de base', ordre: 1, matiereId: 'mat-6e-fran' },
    { id: 'chap-6e-p1', titre: 'États de la matière et mesures de volume', ordre: 1, matiereId: 'mat-6e-phys' },
    // 5e
    { id: 'chap-5e-m1', titre: 'Nombres relatifs et opérations', ordre: 1, matiereId: 'mat-5e-math' },
    { id: 'chap-5e-m2', titre: 'Symétrie centrale et angles du triangle', ordre: 2, matiereId: 'mat-5e-math' },
    { id: 'chap-5e-f1', titre: 'Le récit et l’emploi des temps du passé', ordre: 1, matiereId: 'mat-5e-fran' },
    { id: 'chap-5e-p1', titre: 'Circuits électriques simples en série', ordre: 1, matiereId: 'mat-5e-phys' },
    // 4e
    { id: 'chap-4e-m1', titre: 'Calcul littéral et développement', ordre: 1, matiereId: 'mat-4e-math' },
    { id: 'chap-4e-p1', titre: 'Propagation rectiligne de la lumière', ordre: 1, matiereId: 'mat-4e-phys' },
    { id: 'chap-4e-f1', titre: 'La phrase complexe et la subordination', ordre: 1, matiereId: 'mat-4e-fran' },
    // 3e
    { id: 'chap-3e-m1', titre: 'Théorème de Pythagore et Thalès', ordre: 1, matiereId: 'mat-3e-math' },
    { id: 'chap-3e-p1', titre: 'Optique géométrique et lentilles', ordre: 1, matiereId: 'mat-3e-phys' },
    { id: 'chap-3e-f1', titre: 'Le texte argumentatif et la prise de position', ordre: 1, matiereId: 'mat-3e-fran' },
    // 2nde, 1ère, Terminale
    { id: 'chap-2nde-m1', titre: 'Vecteurs du plan et repérage', ordre: 1, matiereId: 'mat-2nde-math' },
    { id: 'chap-2nde-p1', titre: 'Mouvement et principe d’inertie', ordre: 1, matiereId: 'mat-2nde-phys' },
    { id: 'chap-1ere-m1', titre: 'Polynômes du second degré et dérivation', ordre: 1, matiereId: 'mat-1ere-math' },
    { id: 'chap-1ere-f1', titre: 'Préparation à l’oral et commentaire de texte', ordre: 1, matiereId: 'mat-1ere-fran' },
    { id: 'chap-tle-m1', titre: 'Nombres complexes et fonctions logarithmes', ordre: 1, matiereId: 'mat-tle-math' },
    { id: 'chap-tle-p1', titre: 'Cinématique et lois de Newton', ordre: 1, matiereId: 'mat-tle-phys' },
    { id: 'chap-tle-f1', titre: 'Dissertation littéraire : problématique et plan', ordre: 1, matiereId: 'mat-tle-fran' },
    // Anglophone
    { id: 'chap-f1-m1', titre: 'Number Bases & Directed Numbers', ordre: 1, matiereId: 'mat-f1-math' },
    { id: 'chap-f1-p1', titre: 'Physical Quantities & Measurement', ordre: 1, matiereId: 'mat-f1-phys' },
    { id: 'chap-f2-m1', titre: 'Linear Equations & Algebraic Expressions', ordre: 1, matiereId: 'mat-f2-math' },
    { id: 'chap-f2-e1', titre: 'Sentence Structure & Summary Writing', ordre: 1, matiereId: 'mat-f2-eng' },
    { id: 'chap-f3-p1', titre: 'Forces, Motion & Equilibrium', ordre: 1, matiereId: 'mat-f3-phys' },
    { id: 'chap-f3-m1', titre: 'Simultaneous Linear Equations', ordre: 1, matiereId: 'mat-f3-math' },
    { id: 'chap-f4-m1', titre: 'Trigonometry & Pythagoras Theorem', ordre: 1, matiereId: 'mat-f4-math' },
    { id: 'chap-f4-p1', titre: 'Waves, Reflection & Refraction', ordre: 1, matiereId: 'mat-f4-phys' },
    { id: 'chap-f5-m1', titre: 'Quadratic Functions & Graphs (GCE O-Level)', ordre: 1, matiereId: 'mat-f5-math' },
    { id: 'chap-f5-p1', titre: 'Current Electricity & Ohm’s Law (GCE O-Level)', ordre: 1, matiereId: 'mat-f5-phys' },
    { id: 'chap-ls-p1', titre: 'Electric Fields & Capacitance (GCE A-Level)', ordre: 1, matiereId: 'mat-ls-phys' },
    { id: 'chap-ls-m1', titre: 'Polynomials, Matrices & Vectors', ordre: 1, matiereId: 'mat-ls-math' },
    { id: 'chap-us-m1', titre: 'Differential Equations & Integration', ordre: 1, matiereId: 'mat-us-math' },
    { id: 'chap-us-p1', titre: 'Electromagnetic Induction & AC Circuits', ordre: 1, matiereId: 'mat-us-phys' },
  ];

  // Free lessons ONLY in 6e and 5e (reserveeAbonnes: false). All other classes require subscription.
  const lecons: Lecon[] = [
    // 6e — GRATUIT
    {
      id: 'lec-6e-1',
      titre: 'Fractions simples et comparaison sur la droite graduée',
      description: 'Comprendre numérateur, dénominateur et simplification de fractions en 6e.',
      fichierVideo: '/videos/maths-geometrie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_90c4618e2fcc0911_d4506635.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: false,
      dateCreation: daysAgo(5),
      datePublication: daysAgo(4),
      nombreVues: 312,
      chapitreId: 'chap-6e-m1',
      auteur: 'Prof. Mathieu Ndongo',
    },
    {
      id: 'lec-6e-2',
      titre: 'Périmètre du rectangle, du carré et du cercle',
      description: 'Formules de calcul et tracés géométriques de base avec règle et compas.',
      fichierVideo: '/videos/maths-geometrie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_194c0db2b9c26022_ff5db1dc.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: false,
      dateCreation: daysAgo(4),
      datePublication: daysAgo(3),
      nombreVues: 245,
      chapitreId: 'chap-6e-m2',
      auteur: 'Prof. Mathieu Ndongo',
    },
    {
      id: 'lec-6e-3',
      titre: 'Accorder le verbe avec son sujet dans la phrase simple',
      description: 'Identifier le groupe nominal sujet et éviter les pièges courants.',
      fichierVideo: '/videos/francais-methodologie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_a40995b481fc3b1a_3c9007f1.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: false,
      dateCreation: daysAgo(3),
      datePublication: daysAgo(2),
      nombreVues: 198,
      chapitreId: 'chap-6e-f1',
      auteur: 'Mme Nadine Kamga',
    },
    {
      id: 'lec-6e-4',
      titre: 'Les trois états de la matière et la mesure de masse',
      description: 'Solide, liquide, gaz et lecture d’une éprouvette graduée.',
      fichierVideo: '/videos/physique-mecanique.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_ecf9ea59def5ad20_9cb0cfe9.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: false,
      dateCreation: daysAgo(2),
      datePublication: daysAgo(1),
      nombreVues: 164,
      chapitreId: 'chap-6e-p1',
      auteur: 'Prof. Claire Atangana',
    },
    // 5e — GRATUIT
    {
      id: 'lec-5e-1',
      titre: 'Addition et soustraction des nombres relatifs',
      description: 'Règles des signes et calcul rapide sur les entiers relatifs en 5e.',
      fichierVideo: '/videos/maths-geometrie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_90c4618e2fcc0911_d4506635.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: false,
      dateCreation: daysAgo(5),
      datePublication: daysAgo(3),
      nombreVues: 221,
      chapitreId: 'chap-5e-m1',
      auteur: 'Prof. Mathieu Ndongo',
    },
    {
      id: 'lec-5e-2',
      titre: 'Symétrie centrale : construire le symétrique d’une figure',
      description: 'Propriétés de conservation des longueurs et des angles.',
      fichierVideo: '/videos/maths-geometrie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_194c0db2b9c26022_ff5db1dc.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: false,
      dateCreation: daysAgo(3),
      datePublication: daysAgo(2),
      nombreVues: 173,
      chapitreId: 'chap-5e-m2',
      auteur: 'Prof. Mathieu Ndongo',
    },
    {
      id: 'lec-5e-3',
      titre: 'Passé simple et imparfait dans le récit',
      description: 'Savoir alterner actions brèves et descriptions dans un conte.',
      fichierVideo: '/videos/francais-methodologie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_a40995b481fc3b1a_3c9007f1.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: false,
      dateCreation: daysAgo(2),
      datePublication: daysAgo(1),
      nombreVues: 149,
      chapitreId: 'chap-5e-f1',
      auteur: 'Mme Nadine Kamga',
    },
    {
      id: 'lec-5e-4',
      titre: 'Schématiser un circuit électrique en série',
      description: 'Symboles normalisés, sens du courant et rôle de l’interrupteur.',
      fichierVideo: '/videos/physique-mecanique.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_ecf9ea59def5ad20_9cb0cfe9.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: false,
      dateCreation: daysAgo(1),
      datePublication: now.toISOString(),
      nombreVues: 128,
      chapitreId: 'chap-5e-p1',
      auteur: 'Prof. Claire Atangana',
    },
    // 4e — ABONNÉS
    {
      id: 'lec-4e-1',
      titre: 'Développer et réduire une expression littérale (4e)',
      description: 'Distributivité simple et double avec exercices progressifs.',
      fichierVideo: '/videos/maths-geometrie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_90c4618e2fcc0911_d4506635.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(4),
      datePublication: daysAgo(3),
      nombreVues: 94,
      chapitreId: 'chap-4e-m1',
      auteur: 'Prof. Mathieu Ndongo',
    },
    {
      id: 'lec-4e-2',
      titre: 'Sources lumineuses et propagation en ligne droite',
      description: 'Faisceaux lumineux, chambre noire et formation des ombres.',
      fichierVideo: '/videos/physique-mecanique.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_ecf9ea59def5ad20_9cb0cfe9.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(3),
      datePublication: daysAgo(2),
      nombreVues: 76,
      chapitreId: 'chap-4e-p1',
      auteur: 'Prof. Claire Atangana',
    },
    {
      id: 'lec-4e-3',
      titre: 'Propositions subordonnées relatives et conjonctives',
      description: 'Analyser et rédiger des phrases complexes avec justesse.',
      fichierVideo: '/videos/francais-methodologie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_a40995b481fc3b1a_3c9007f1.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(2),
      datePublication: daysAgo(1),
      nombreVues: 64,
      chapitreId: 'chap-4e-f1',
      auteur: 'Mme Nadine Kamga',
    },
    // 3e — ABONNÉS
    {
      id: 'lec-3e-1',
      titre: 'Théorème de Pythagore : démonstration et applications BEPC',
      description: 'Calcul de longueurs dans un triangle rectangle et réciproque.',
      fichierVideo: '/videos/maths-geometrie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_90c4618e2fcc0911_d4506635.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(6),
      datePublication: daysAgo(4),
      nombreVues: 280,
      chapitreId: 'chap-3e-m1',
      auteur: 'Prof. Mathieu Ndongo',
    },
    {
      id: 'lec-3e-2',
      titre: 'Lentilles convergentes : construction graphique des images',
      description: 'Rayons particuliers, foyer image et calcul du grandissement.',
      fichierVideo: '/videos/physique-mecanique.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_ecf9ea59def5ad20_9cb0cfe9.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(5),
      datePublication: daysAgo(3),
      nombreVues: 162,
      chapitreId: 'chap-3e-p1',
      auteur: 'Prof. Claire Atangana',
    },
    {
      id: 'lec-3e-3',
      titre: 'Structurer un paragraphe argumentatif efficace (BEPC)',
      description: 'Connecteurs logiques, thèse, argument et exemple littéraire.',
      fichierVideo: '/videos/francais-methodologie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_a40995b481fc3b1a_3c9007f1.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(2),
      datePublication: daysAgo(1),
      nombreVues: 138,
      chapitreId: 'chap-3e-f1',
      auteur: 'Mme Nadine Kamga',
    },
    // 2nde — ABONNÉS
    {
      id: 'lec-2nde-1',
      titre: 'Calcul vectoriel et colinéarité dans le plan',
      description: 'Relation de Chasles, coordonnées et alignement de trois points.',
      fichierVideo: '/videos/maths-geometrie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_194c0db2b9c26022_ff5db1dc.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(4),
      datePublication: daysAgo(2),
      nombreVues: 115,
      chapitreId: 'chap-2nde-m1',
      auteur: 'Dr. Samuel Etoa',
    },
    {
      id: 'lec-2nde-2',
      titre: 'Relativité du mouvement et principe d’inertie',
      description: 'Référentiels, vecteurs vitesse et équilibre d’un solide.',
      fichierVideo: '/videos/physique-mecanique.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_ecf9ea59def5ad20_9cb0cfe9.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(3),
      datePublication: daysAgo(1),
      nombreVues: 98,
      chapitreId: 'chap-2nde-p1',
      auteur: 'Prof. Claire Atangana',
    },
    // 1ère — ABONNÉS
    {
      id: 'lec-1ere-1',
      titre: 'Nombre dérivé et tangente à une courbe',
      description: 'Formules de dérivation usuelles et étude de variations.',
      fichierVideo: '/videos/maths-geometrie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_90c4618e2fcc0911_d4506635.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(3),
      datePublication: daysAgo(2),
      nombreVues: 144,
      chapitreId: 'chap-1ere-m1',
      auteur: 'Dr. Samuel Etoa',
    },
    {
      id: 'lec-1ere-2',
      titre: 'Méthode du commentaire composé au Probatoire',
      description: 'Dégager les axes de lecture et analyser les figures de style.',
      fichierVideo: '/videos/francais-methodologie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_a40995b481fc3b1a_3c9007f1.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(2),
      datePublication: daysAgo(1),
      nombreVues: 112,
      chapitreId: 'chap-1ere-f1',
      auteur: 'Mme Nadine Kamga',
    },
    // Terminale — ABONNÉS
    {
      id: 'lec-tle-1',
      titre: 'Forme exponentielle des nombres complexes (Baccalauréat)',
      description: 'Module, argument, formules d’Euler et géométrie dans le plan complexe.',
      fichierVideo: '/videos/maths-geometrie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_90c4618e2fcc0911_d4506635.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(2),
      datePublication: daysAgo(1),
      nombreVues: 310,
      chapitreId: 'chap-tle-m1',
      auteur: 'Dr. Samuel Etoa',
    },
    {
      id: 'lec-tle-2',
      titre: 'Deuxième loi de Newton et mouvement sur plan incliné',
      description: 'Bilan des forces, projection sur repère et accélération du centre d’inertie.',
      fichierVideo: '/videos/physique-mecanique.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_ecf9ea59def5ad20_9cb0cfe9.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(2),
      datePublication: now.toISOString(),
      nombreVues: 274,
      chapitreId: 'chap-tle-p1',
      auteur: 'Prof. Claire Atangana',
    },
    {
      id: 'lec-tle-3',
      titre: 'Rédiger l’introduction de dissertation littéraire',
      description: 'Amorce, problématique et annonce du plan pour le Baccalauréat.',
      fichierVideo: '/videos/francais-methodologie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_a40995b481fc3b1a_3c9007f1.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(1),
      datePublication: now.toISOString(),
      nombreVues: 185,
      chapitreId: 'chap-tle-f1',
      auteur: 'Mme Nadine Kamga',
    },
    // Anglophone Form 1–5 & Lower/Upper Sixth — ABONNÉS
    {
      id: 'lec-f1-1',
      titre: 'Converting Between Binary and Denary Bases (Form 1)',
      description: 'Step-by-step base conversion and directed number operations.',
      fichierVideo: '/videos/maths-geometrie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_90c4618e2fcc0911_d4506635.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(3),
      datePublication: daysAgo(2),
      nombreVues: 68,
      chapitreId: 'chap-f1-m1',
      auteur: 'Mr. Paul Ngu',
    },
    {
      id: 'lec-f1-2',
      titre: 'SI Units, Length and Volume Measurement (Form 1)',
      description: 'Using vernier calipers, measuring cylinders and reading scales accurately.',
      fichierVideo: '/videos/physique-mecanique.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_ecf9ea59def5ad20_9cb0cfe9.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(2),
      datePublication: daysAgo(1),
      nombreVues: 54,
      chapitreId: 'chap-f1-p1',
      auteur: 'Dr. Grace Tanyi',
    },
    {
      id: 'lec-f2-1',
      titre: 'Solving Linear Equations & Factorisation (Form 2)',
      description: 'Simplifying algebraic expressions and solving one-variable equations.',
      fichierVideo: '/videos/maths-geometrie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_194c0db2b9c26022_ff5db1dc.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(3),
      datePublication: daysAgo(2),
      nombreVues: 62,
      chapitreId: 'chap-f2-m1',
      auteur: 'Mr. Paul Ngu',
    },
    {
      id: 'lec-f2-2',
      titre: 'Effective Paragraphing & Summary Techniques (Form 2)',
      description: 'Identifying topic sentences and condensing passages clearly.',
      fichierVideo: '/videos/francais-methodologie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_a40995b481fc3b1a_3c9007f1.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(2),
      datePublication: daysAgo(1),
      nombreVues: 49,
      chapitreId: 'chap-f2-e1',
      auteur: 'Mrs. Brenda Fon',
    },
    {
      id: 'lec-f3-1',
      titre: 'Newton’s Laws, Resultant Forces & Moments (Form 3)',
      description: 'Balanced forces, turning effects and equilibrium conditions.',
      fichierVideo: '/videos/physique-mecanique.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_ecf9ea59def5ad20_9cb0cfe9.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(3),
      datePublication: daysAgo(2),
      nombreVues: 71,
      chapitreId: 'chap-f3-p1',
      auteur: 'Dr. Grace Tanyi',
    },
    {
      id: 'lec-f3-2',
      titre: 'Substitution & Elimination Methods (Form 3)',
      description: 'Solving simultaneous linear equations and word problems.',
      fichierVideo: '/videos/maths-geometrie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_90c4618e2fcc0911_d4506635.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(2),
      datePublication: daysAgo(1),
      nombreVues: 64,
      chapitreId: 'chap-f3-m1',
      auteur: 'Mr. Paul Ngu',
    },
    {
      id: 'lec-f4-1',
      titre: 'Sine, Cosine & Tangent in Right Triangles (Form 4)',
      description: 'Trigonometric ratios and elevation/depression problems.',
      fichierVideo: '/videos/maths-geometrie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_194c0db2b9c26022_ff5db1dc.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(3),
      datePublication: daysAgo(2),
      nombreVues: 84,
      chapitreId: 'chap-f4-m1',
      auteur: 'Mr. Paul Ngu',
    },
    {
      id: 'lec-f4-2',
      titre: 'Wave Properties & Snell’s Law of Refraction (Form 4)',
      description: 'Frequency, wavelength, refractive index and total internal reflection.',
      fichierVideo: '/videos/physique-mecanique.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_ecf9ea59def5ad20_9cb0cfe9.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(2),
      datePublication: daysAgo(1),
      nombreVues: 58,
      chapitreId: 'chap-f4-p1',
      auteur: 'Dr. Grace Tanyi',
    },
    {
      id: 'lec-f5-1',
      titre: 'Vertex Form & Discriminant of Quadratics (Form 5)',
      description: 'Solving quadratic equations and sketching parabolas for GCE O-Level.',
      fichierVideo: '/videos/maths-geometrie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_90c4618e2fcc0911_d4506635.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(2),
      datePublication: daysAgo(1),
      nombreVues: 92,
      chapitreId: 'chap-f5-m1',
      auteur: 'Mr. Paul Ngu',
    },
    {
      id: 'lec-f5-2',
      titre: 'Series & Parallel Resistors for GCE O-Level (Form 5)',
      description: 'Ohm’s law, potential dividers and electrical power calculations.',
      fichierVideo: '/videos/physique-mecanique.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_ecf9ea59def5ad20_9cb0cfe9.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(1),
      datePublication: now.toISOString(),
      nombreVues: 77,
      chapitreId: 'chap-f5-p1',
      auteur: 'Dr. Grace Tanyi',
    },
    {
      id: 'lec-ls-1',
      titre: 'Coulomb’s Law & Capacitor Networks (Lower Sixth)',
      description: 'Electric field strength, potential and energy stored in capacitors.',
      fichierVideo: '/videos/physique-mecanique.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_ecf9ea59def5ad20_9cb0cfe9.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(2),
      datePublication: daysAgo(1),
      nombreVues: 63,
      chapitreId: 'chap-ls-p1',
      auteur: 'Dr. Grace Tanyi',
    },
    {
      id: 'lec-ls-2',
      titre: 'Determinants, Inverse Matrices & Vectors (Lower Sixth)',
      description: 'Solving 3x3 linear systems and vector geometry for GCE A-Level.',
      fichierVideo: '/videos/maths-geometrie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_194c0db2b9c26022_ff5db1dc.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(1),
      datePublication: now.toISOString(),
      nombreVues: 55,
      chapitreId: 'chap-ls-m1',
      auteur: 'Mr. Paul Ngu',
    },
    {
      id: 'lec-us-1',
      titre: 'First-Order Differential Equations (Upper Sixth)',
      description: 'Separable variables and integrating factors for GCE A-Level.',
      fichierVideo: '/videos/maths-geometrie.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_194c0db2b9c26022_ff5db1dc.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(1),
      datePublication: now.toISOString(),
      nombreVues: 81,
      chapitreId: 'chap-us-m1',
      auteur: 'Mr. Paul Ngu',
    },
    {
      id: 'lec-us-2',
      titre: 'Faraday’s Law & Electromagnetic Induction (Upper Sixth)',
      description: 'Magnetic flux linkage, Lenz’s law and transformers.',
      fichierVideo: '/videos/physique-mecanique.mp4',
      miniature: '/assets/aistudio/Gemini_Generated_Image_ecf9ea59def5ad20_9cb0cfe9.jpeg',
      duree: 30,
      statut: 'publiee',
      reserveeAbonnes: true,
      dateCreation: daysAgo(1),
      datePublication: now.toISOString(),
      nombreVues: 69,
      chapitreId: 'chap-us-p1',
      auteur: 'Dr. Grace Tanyi',
    },
  ];

  return {
    seedVersion: CURRENT_SEED_VERSION,
    systemes,
    cycles,
    classes,
    matieres,
    chapitres,
    lecons,
    users: [],
    commentaires: [],
    jaimes: [],
    aRegarderPlusTard: [],
    progressions: [],
    formules: [
      {
        id: 'form-mensuelle',
        nom: 'Formule Mensuelle',
        dureeJours: 30,
        montant: 1500,
        description:
          'Accès complet de la 4e à la Terminale et de Form 1 à Upper Sixth pendant 30 jours.',
      },
      {
        id: 'form-trimestrielle',
        nom: 'Formule Trimestrielle',
        dureeJours: 90,
        montant: 3900,
        description:
          'Idéal pour préparer un trimestre complet ou les examens officiels (BEPC, Probatoire, Bac, GCE).',
      },
    ],
    abonnements: [],
    paiements: [],
  };
}

class DataStore {
  private state: DatabaseState;

  constructor() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw) as DatabaseState;
        if (parsed.seedVersion !== CURRENT_SEED_VERSION) {
          this.state = createInitialState();
          this.save();
        } else {
          this.state = parsed;
        }
      } catch {
        this.state = createInitialState();
        this.save();
      }
    } else {
      this.state = createInitialState();
      this.save();
    }

    if (this.ensureDemoAccounts()) {
      this.save();
    }
  }

  private ensureDemoAccounts(): boolean {
    const now = new Date().toISOString();
    let changed = false;

    const demoAccounts: UserRecord[] = [
      {
        id: 'usr-demo-eleve',
        nom: 'Démonstration',
        prenom: 'Élève',
        courriel: 'eleve@savoir.demo',
        passwordHash: hashPassword('Eleve2026!'),
        role: 'eleve',
        actif: true,
        classeId: 'cls-tle',
        dateInscription: now,
      },
      {
        id: 'usr-demo-admin',
        nom: 'Démonstration',
        prenom: 'Administrateur',
        courriel: 'admin@savoir.demo',
        passwordHash: hashPassword('Admin2026!'),
        role: 'admin',
        actif: true,
        classeId: 'cls-tle',
        dateInscription: now,
      },
    ];

    for (const account of demoAccounts) {
      const exists = this.state.users.some(
        (user) => user.courriel.trim().toLowerCase() === account.courriel
      );
      if (!exists) {
        this.state.users.push(account);
        changed = true;
      }
    }

    return changed;
  }

  save(): void {
    fs.writeFileSync(DB_FILE, JSON.stringify(this.state, null, 2), 'utf-8');
  }

  get db(): DatabaseState {
    return this.state;
  }

  hasActiveSubscription(userId: string): boolean {
    const now = Date.now();
    let changed = false;
    for (const sub of this.state.abonnements) {
      if (sub.userId === userId && (sub.statut === 'actif' || sub.statut === 'resilie')) {
        if (new Date(sub.dateFin).getTime() <= now) {
          sub.statut = 'expire';
          changed = true;
        }
      }
    }
    if (changed) this.save();

    return this.state.abonnements.some(
      (s) =>
        s.userId === userId &&
        (s.statut === 'actif' || s.statut === 'resilie') &&
        new Date(s.dateFin).getTime() > now
    );
  }

  toPublicUser(user: UserRecord, includeEmail = false): UserPublic {
    const cls =
      this.state.classes.find((c) => c.id === user.classeId) || this.state.classes[0];
    const cyc =
      this.state.cycles.find((cy) => cy.id === cls.cycleId) || this.state.cycles[0];
    const sys =
      this.state.systemes.find((s) => s.id === cyc.systemeId) || this.state.systemes[0];

    return {
      id: user.id,
      nom: user.nom,
      prenom: user.prenom,
      ...(includeEmail ? { courriel: user.courriel } : {}),
      role: user.role,
      actif: user.actif,
      classeId: cls.id,
      classeNom: cls.nom,
      cycleId: cyc.id,
      cycleNom: cyc.nom,
      systemeId: sys.id,
      systemeNom: sys.nom,
      dateInscription: user.dateInscription,
    };
  }

  enrichLesson(lecon: Lecon, currentUser?: UserRecord | null): LeconEnrichie {
    const chap = this.state.chapitres.find((c) => c.id === lecon.chapitreId);
    const mat = chap ? this.state.matieres.find((m) => m.id === chap.matiereId) : undefined;
    const cls = mat ? this.state.classes.find((c) => c.id === mat.classeId) : undefined;
    const cyc = cls ? this.state.cycles.find((cy) => cy.id === cls.cycleId) : undefined;
    const sys = cyc ? this.state.systemes.find((s) => s.id === cyc.systemeId) : undefined;

    const likesCount = this.state.jaimes.filter((j) => j.leconId === lecon.id).length;
    const likedByMe = currentUser
      ? this.state.jaimes.some((j) => j.leconId === lecon.id && j.userId === currentUser.id)
      : false;
    const inWatchLater = currentUser
      ? this.state.aRegarderPlusTard.some((w) => w.leconId === lecon.id && w.userId === currentUser.id)
      : false;
    const prog = currentUser
      ? this.state.progressions.find((p) => p.leconId === lecon.id && p.userId === currentUser.id)
      : undefined;

    const isFreeClass = cls?.nom === '6e' || cls?.nom === '5e';
    const effectivelyRestricted = !isFreeClass || lecon.reserveeAbonnes;
    const hasSub = currentUser ? this.hasActiveSubscription(currentUser.id) : false;
    const lockedForUser = effectivelyRestricted && !hasSub;

    return {
      ...lecon,
      reserveeAbonnes: effectivelyRestricted,
      chapitreTitre: chap?.titre ?? 'Chapitre',
      matiereId: mat?.id ?? '',
      matiereNom: mat?.nom ?? 'Matière',
      classeId: cls?.id ?? '',
      classeNom: cls?.nom ?? 'Classe',
      cycleId: cyc?.id ?? '',
      cycleNom: cyc?.nom ?? 'Cycle',
      systemeId: sys?.id ?? '',
      systemeNom: sys?.nom ?? 'Système',
      likesCount,
      likedByMe,
      inWatchLater,
      progression: prog
        ? {
            dernierePosition: prog.dernierePosition,
            terminee: prog.terminee,
            dateMiseAJour: prog.dateMiseAJour,
          }
        : null,
      lockedForUser,
    };
  }
}

export const store = new DataStore();
