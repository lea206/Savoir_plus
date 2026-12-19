export interface AdminLesson {
  id: string;
  titre: string;
  classe: string;
  statut: 'publiee' | 'brouillon';
  nombreVues: number;
  auteur: string;
}

export interface AdminStudent {
  id: string;
  prenom: string;
  nom: string;
  courriel: string;
  classe: string;
  actif: boolean;
  dateInscription: string;
}

export interface AdminComment {
  id: string;
  texte: string;
  auteur: string;
  leconTitre: string;
  masque: boolean;
}

export interface AdminSubscription {
  id: string;
  eleve: string;
  formule: string;
  montant: number;
  statut: 'actif' | 'expire' | 'resilie';
  dateFin: string;
}

export interface AdminTaxonomyData {
  systemes: Array<{ id: string; nom: string }>;
  cycles: Array<{ id: string; nom: string; systemeId: string }>;
  classes: Array<{ id: string; nom: string; cycleId: string }>;
  matieres: Array<{ id: string; nom: string; classeId: string }>;
  chapitres: Array<{ id: string; titre: string; matiereId: string }>;
}

export interface AdminStoreData {
  lessons: AdminLesson[];
  students: AdminStudent[];
  comments: AdminComment[];
  subscriptions: AdminSubscription[];
  taxonomy: AdminTaxonomyData;
}

const ADMIN_STORE_KEY = 'savoirplus-admin-store';

const initialData: AdminStoreData = {
  lessons: [
    { id: 'lec-tle-1', titre: 'Forme exponentielle des nombres complexes', classe: 'Terminale', statut: 'publiee', nombreVues: 310, auteur: 'Dr. Samuel Etoa' },
    { id: 'lec-tle-2', titre: 'Deuxième loi de Newton et mouvement sur plan incliné', classe: 'Terminale', statut: 'publiee', nombreVues: 274, auteur: 'Prof. Claire Atangana' },
    { id: 'lec-tle-3', titre: 'Rédiger l’introduction de dissertation littéraire', classe: 'Terminale', statut: 'publiee', nombreVues: 185, auteur: 'Mme Nadine Kamga' },
    { id: 'lec-5e-4', titre: 'Schématiser un circuit électrique en série', classe: '5e', statut: 'publiee', nombreVues: 128, auteur: 'Prof. Claire Atangana' },
    { id: 'lec-3e-1', titre: 'Théorème de Pythagore : applications BEPC', classe: '3e', statut: 'brouillon', nombreVues: 0, auteur: 'Prof. Mathieu Ndongo' },
  ],
  students: [
    { id: 'usr-demo-eleve', prenom: 'Élève', nom: 'Démonstration', courriel: 'eleve@savoir.demo', classe: 'Terminale', actif: true, dateInscription: '2026-12-18' },
    { id: 'usr-local-demo-1', prenom: 'Marie', nom: 'N.', courriel: 'marie@savoir.demo', classe: '5e', actif: true, dateInscription: '2026-12-17' },
    { id: 'usr-local-demo-2', prenom: 'Junior', nom: 'M.', courriel: 'junior@savoir.demo', classe: '3e', actif: false, dateInscription: '2026-12-15' },
  ],
  subscriptions: [
    { id: 'sub-1', eleve: 'Junior N.', formule: 'Trimestrielle', montant: 3900, statut: 'actif', dateFin: '2027-03-18' },
    { id: 'sub-2', eleve: 'Marie M.', formule: 'Mensuelle', montant: 1500, statut: 'actif', dateFin: '2027-01-18' },
    { id: 'sub-3', eleve: 'Ange K.', formule: 'Mensuelle', montant: 1500, statut: 'expire', dateFin: '2026-11-30' },
  ],
  comments: [
    { id: 'com-1', texte: 'Merci, cet exemple m’aide beaucoup.', auteur: 'Marie N.', leconTitre: 'Schématiser un circuit électrique en série', masque: false },
    { id: 'com-2', texte: 'La démonstration est claire.', auteur: 'Junior M.', leconTitre: 'Deuxième loi de Newton', masque: false },
  ],
  taxonomy: {
    systemes: [
      { id: 'sys-fr', nom: 'Francophone' },
      { id: 'sys-en', nom: 'Anglophone' },
    ],
    cycles: [
      { id: 'cyc-fr-1', nom: 'Premier cycle', systemeId: 'sys-fr' },
      { id: 'cyc-fr-2', nom: 'Second cycle', systemeId: 'sys-fr' },
      { id: 'cyc-en-1', nom: 'Premier cycle', systemeId: 'sys-en' },
      { id: 'cyc-en-2', nom: 'Second cycle', systemeId: 'sys-en' },
    ],
    classes: [
      { id: 'cls-6e', nom: '6e', cycleId: 'cyc-fr-1' },
      { id: 'cls-5e', nom: '5e', cycleId: 'cyc-fr-1' },
      { id: 'cls-4e', nom: '4e', cycleId: 'cyc-fr-1' },
      { id: 'cls-3e', nom: '3e', cycleId: 'cyc-fr-1' },
      { id: 'cls-2nde', nom: '2nde', cycleId: 'cyc-fr-2' },
      { id: 'cls-1ere', nom: '1ère', cycleId: 'cyc-fr-2' },
      { id: 'cls-tle', nom: 'Terminale', cycleId: 'cyc-fr-2' },
      { id: 'cls-f1', nom: 'Form 1', cycleId: 'cyc-en-1' },
      { id: 'cls-f2', nom: 'Form 2', cycleId: 'cyc-en-1' },
      { id: 'cls-f5', nom: 'Form 5', cycleId: 'cyc-en-1' },
      { id: 'cls-us', nom: 'Upper Sixth', cycleId: 'cyc-en-2' },
    ],
    matieres: [
      { id: 'mat-tle-math', nom: 'Mathématiques', classeId: 'cls-tle' },
      { id: 'mat-tle-phys', nom: 'Physique', classeId: 'cls-tle' },
      { id: 'mat-tle-svt', nom: 'SVT', classeId: 'cls-tle' },
      { id: 'mat-tle-fran', nom: 'Français', classeId: 'cls-tle' },
      { id: 'mat-5e-phys', nom: 'Physique', classeId: 'cls-5e' },
    ],
    chapitres: [
      { id: 'chap-tle-m1', titre: 'Nombres complexes', matiereId: 'mat-tle-math' },
      { id: 'chap-tle-m2', titre: 'Limites et continuité', matiereId: 'mat-tle-math' },
      { id: 'chap-tle-m3', titre: 'Dérivation', matiereId: 'mat-tle-math' },
      { id: 'chap-tle-p1', titre: 'Cinématique', matiereId: 'mat-tle-phys' },
      { id: 'chap-tle-s1', titre: 'Génétique humaine', matiereId: 'mat-tle-svt' },
      { id: 'chap-5e-p1', titre: 'Circuits électriques simples', matiereId: 'mat-5e-phys' },
    ],
  },
};

export function getAdminStore(): AdminStoreData {
  try {
    const stored = localStorage.getItem(ADMIN_STORE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<AdminStoreData>;
      return {
        ...initialData,
        ...parsed,
        subscriptions: parsed.subscriptions || initialData.subscriptions,
        taxonomy: parsed.taxonomy || initialData.taxonomy,
      };
    }
  } catch {
    // Use the initial demonstration store if local data is invalid.
  }
  localStorage.setItem(ADMIN_STORE_KEY, JSON.stringify(initialData));
  return initialData;
}

export function saveAdminStore(data: AdminStoreData): void {
  localStorage.setItem(ADMIN_STORE_KEY, JSON.stringify(data));
}
