// Textes de la page d'accueil publique, en français et en anglais.
import type { Langue } from '@/src/socle/langue/langue';

const fr = {
  hero: {
    etiquette: 'Plateforme de streaming éducatif',
    titre: ['Les cours de ta classe ', 'en vidéo', ', partout, à ton rythme.'],
    texte: 'Savoir+ rassemble des leçons vidéo classées par système éducatif, cycle, classe, matière et chapitre. Révise, revois une notion, prépare tes examens.',
    creer: 'Créer mon compte gratuit',
    decouvrir: 'Découvrir',
    atouts: ['Programmes francophone et anglophone', 'De la 6e à la Terminale'],
  },
  apercu: {
    reprendre: 'Reprendre',
    titre: 'Limites et continuité — exercices corrigés',
    details: 'Mathématiques · Chapitre 2 · M. Ndzana',
    regarde: '62 % regardé',
    reste: '7 min restantes',
  },
  chiffres: ['leçons vidéo', 'classes couvertes', 'systèmes éducatifs', 'qualité minimale légère'],
  fonctionnalites: {
    etiquette: 'Présentation',
    titre: 'Tout pour apprendre, au même endroit',
    texte: 'Des vidéos pédagogiques centralisées et faciles à retrouver, pour les élèves comme pour les enseignants.',
    liste: [
      { titre: 'Contenus bien rangés', texte: "Chaque vidéo est classée par système éducatif, cycle, classe, matière et chapitre : l'élève trouve tout de suite sa leçon." },
      { titre: 'Recherche et filtres', texte: 'Mots-clés et filtres combinés pour retrouver une notion précise en quelques secondes.' },
      { titre: 'Pensé pour les petites connexions', texte: 'Qualité réglable (360p à 720p) et lecteur léger pour regarder même avec peu de données.' },
      { titre: 'Ma liste et historique', texte: "Garder une leçon pour plus tard, reprendre où on s'est arrêté, suivre sa progression." },
      { titre: 'Questions sous les vidéos', texte: "Les élèves posent leurs questions ; les commentaires sont modérés par l'équipe." },
      { titre: 'Espace administrateur sécurisé', texte: 'Ajout des leçons, gestion des niveaux, des élèves et des abonnements, réservé au rôle administrateur.' },
    ],
  },
  parcours: {
    etiquette: 'Comment ça marche',
    titre: 'Ta leçon en six niveaux',
    texte: 'Du système éducatif à la vidéo : choisis à chaque niveau et arrive directement à la bonne leçon.',
    niveaux: [
      { nom: 'Système', exemple: 'Francophone' },
      { nom: 'Cycle', exemple: 'Second cycle' },
      { nom: 'Classe', exemple: 'Terminale C' },
      { nom: 'Matière', exemple: 'Mathématiques' },
      { nom: 'Chapitre', exemple: 'Fonctions' },
      { nom: 'Leçon', exemple: 'Limites' },
    ],
  },
  lecons: {
    etiquette: 'Aperçu',
    titre: 'Des leçons prêtes à regarder',
    texte: 'Quelques leçons récentes. Connecte-toi pour les regarder et retrouver celles de ta classe.',
  },
  formules: {
    etiquette: 'Formules',
    titre: 'Commence gratuitement, abonne-toi si tu veux',
    texte: "Le compte est gratuit. L'abonnement ouvre en plus les leçons réservées aux abonnés.",
    conseillee: 'Conseillée',
    mois: 'mois',
    plusieursMois: 'mois',
    choisir: 'Choisir cette formule',
    chargement: 'Chargement des formules…',
    indisponibles: 'Les formules sont indisponibles pour le moment. Réessaie plus tard.',
  },
  questions: {
    etiquette: 'Questions',
    titre: 'Questions fréquentes',
    texte: "L'essentiel à savoir avant de créer ton compte.",
    liste: [
      { question: 'Savoir+ est-il gratuit ?', reponse: 'La création du compte est gratuite, et la plupart des leçons aussi. Certaines leçons sont réservées aux abonnés : elles portent le badge « Abonnés ».' },
      { question: 'Quels programmes sont couverts ?', reponse: 'Les programmes francophone et anglophone du secondaire, classés par cycle, classe, matière et chapitre.' },
      { question: "Comment payer l'abonnement ?", reponse: "Par Mobile Money. Dans cette version du projet, le paiement est simulé : aucun argent n'est débité." },
      { question: 'Que se passe-t-il si je résilie mon abonnement ?', reponse: "Tu gardes l'accès aux leçons réservées jusqu'à la date de fin de ton abonnement." },
    ],
  },
  appel: { titre: 'Prêt à réviser ?', texte: 'Crée ton compte, choisis ta classe et regarde ta première leçon.' },
};

const en: typeof fr = {
  hero: {
    etiquette: 'Educational streaming platform',
    titre: ['Your class lessons ', 'on video', ', anywhere, at your own pace.'],
    texte: 'Savoir+ brings together video lessons sorted by education system, cycle, class, subject and chapter. Revise, go over a topic again, prepare for your exams.',
    creer: 'Create my free account',
    decouvrir: 'Discover',
    atouts: ['Francophone and Anglophone curricula', 'From Form 1 to Upper Sixth'],
  },
  apercu: {
    reprendre: 'Continue watching',
    titre: 'Limits and continuity — worked exercises',
    details: 'Mathematics · Chapter 2 · M. Ndzana',
    regarde: '62% watched',
    reste: '7 min left',
  },
  chiffres: ['video lessons', 'classes covered', 'education systems', 'lightest video quality'],
  fonctionnalites: {
    etiquette: 'Overview',
    titre: 'Everything you need to learn, in one place',
    texte: 'Educational videos gathered in one place and easy to find, for students and teachers alike.',
    liste: [
      { titre: 'Well-organised content', texte: 'Every video is sorted by education system, cycle, class, subject and chapter, so students find their lesson straight away.' },
      { titre: 'Search and filters', texte: 'Combine keywords and filters to find a specific topic in seconds.' },
      { titre: 'Built for slow connections', texte: 'Adjustable quality (360p to 720p) and a lightweight player, even with little data.' },
      { titre: 'My list and history', texte: 'Save a lesson for later, pick up where you left off, track your progress.' },
      { titre: 'Questions under the videos', texte: 'Students ask their questions; comments are moderated by the team.' },
      { titre: 'Secure admin area', texte: 'Add lessons and manage levels, students and subscriptions, for administrators only.' },
    ],
  },
  parcours: {
    etiquette: 'How it works',
    titre: 'Your lesson in six levels',
    texte: 'From the education system to the video: choose at each level and go straight to the right lesson.',
    niveaux: [
      { nom: 'System', exemple: 'Anglophone' },
      { nom: 'Cycle', exemple: 'Second Cycle' },
      { nom: 'Class', exemple: 'Upper Sixth' },
      { nom: 'Subject', exemple: 'Mathematics' },
      { nom: 'Chapter', exemple: 'Functions' },
      { nom: 'Lesson', exemple: 'Limits' },
    ],
  },
  lecons: {
    etiquette: 'Preview',
    titre: 'Lessons ready to watch',
    texte: 'A few recent lessons. Log in to watch them and find the ones for your class.',
  },
  formules: {
    etiquette: 'Plans',
    titre: 'Start for free, subscribe if you want',
    texte: 'Your account is free. A subscription also unlocks the subscriber-only lessons.',
    conseillee: 'Recommended',
    mois: 'month',
    plusieursMois: 'months',
    choisir: 'Choose this plan',
    chargement: 'Loading plans…',
    indisponibles: 'Plans are unavailable right now. Please try again later.',
  },
  questions: {
    etiquette: 'Questions',
    titre: 'Frequently asked questions',
    texte: 'What you need to know before creating your account.',
    liste: [
      { question: 'Is Savoir+ free?', reponse: 'Creating an account is free, and so are most lessons. Some lessons are for subscribers only: they carry the “Subscribers” badge.' },
      { question: 'Which curricula are covered?', reponse: 'The Francophone and Anglophone secondary school curricula, sorted by cycle, class, subject and chapter.' },
      { question: 'How do I pay for a subscription?', reponse: 'With Mobile Money. In this version of the project, payment is simulated: no money is taken.' },
      { question: 'What happens if I cancel my subscription?', reponse: 'You keep access to the subscriber-only lessons until your subscription ends.' },
    ],
  },
  appel: { titre: 'Ready to revise?', texte: 'Create your account, choose your class and watch your first lesson.' },
};

export const textes: Record<Langue, typeof fr> = { fr, en };

// Les formules viennent de la base, en français. Un texte absent d'ici reste tel quel.
const formulesEn: Record<string, string> = {
  Mensuel: 'Monthly',
  Trimestriel: 'Quarterly',
  Annuel: 'Yearly',
  'Accès illimité aux leçons réservées': 'Unlimited access to subscriber-only lessons',
  "Accès illimité toute l'année": 'Unlimited access all year round',
  'Téléchargement des fiches PDF': 'PDF worksheet downloads',
  'Économie de 500 FCFA': 'Save 500 FCFA',
  'Économie de 6 000 FCFA': 'Save 6,000 FCFA',
};

export const traduireFormule = (texte: string, langue: Langue) =>
  langue === 'en' ? (formulesEn[texte] ?? texte) : texte;
