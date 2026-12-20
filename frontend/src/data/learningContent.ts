import type { LeconEnrichie } from '../types.ts';

export interface VideoChapterMark {
  id: string;
  seconds: number;
  title: string;
  hint: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ExamPaperItem {
  id: string;
  exam: 'BEPC' | 'Probatoire' | 'Baccalauréat' | 'GCE O-Level' | 'GCE A-Level';
  system: 'francophone' | 'anglophone';
  year: number;
  subject: string;
  title: string;
  durationLabel: string;
  statement: string;
  solutionSteps: string[];
}

export interface FormulaNotionItem {
  id: string;
  subject: string;
  level: string;
  title: string;
  expression: string;
  explanation: string;
  keywords: string[];
}

export function getLessonChapters(lesson: LeconEnrichie, lang: 'fr' | 'en'): VideoChapterMark[] {
  const total = Math.max(20, lesson.duree || 30);
  const t1 = Math.max(3, Math.floor(total * 0.22));
  const t2 = Math.max(t1 + 4, Math.floor(total * 0.52));
  const t3 = Math.max(t2 + 4, Math.floor(total * 0.78));

  if (lang === 'en') {
    return [
      { id: 'c1', seconds: 0, title: 'Introduction & context', hint: lesson.chapitreTitre },
      { id: 'c2', seconds: t1, title: 'Core concept & rule', hint: lesson.matiereNom },
      { id: 'c3', seconds: t2, title: 'Worked example', hint: 'Step-by-step method' },
      { id: 'c4', seconds: Math.min(total - 2, t3), title: 'Key takeaway & exam tip', hint: 'Summary' },
    ];
  }

  return [
    { id: 'c1', seconds: 0, title: 'Introduction et objectif', hint: lesson.chapitreTitre },
    { id: 'c2', seconds: t1, title: 'Notions essentielles', hint: lesson.matiereNom },
    { id: 'c3', seconds: t2, title: 'Exemple d’application', hint: 'Méthode pas à pas' },
    { id: 'c4', seconds: Math.min(total - 2, t3), title: 'Synthèse et pièges d’examen', hint: 'À retenir' },
  ];
}

export function getLessonQuiz(lesson: LeconEnrichie, lang: 'fr' | 'en'): QuizQuestion[] {
  const mat = lesson.matiereNom.toLowerCase();

  if (mat.includes('math')) {
    return lang === 'en'
      ? [
          {
            id: 'q1',
            question: `In "${lesson.chapitreTitre}", what is the first reliable step before solving a problem?`,
            options: [
              'Identify the known data, units, and what is being asked',
              'Guess the final number immediately',
              'Skip straight to the last line of the calculation',
              'Ignore signs and parentheses',
            ],
            correctIndex: 0,
            explanation: 'Listing given data and the target unknown avoids sign and unit mistakes during exams.',
          },
          {
            id: 'q2',
            question: 'When simplifying a linear equation like 2x + 6 = 14, what is the value of x?',
            options: ['x = 3', 'x = 4', 'x = 10', 'x = 7'],
            correctIndex: 1,
            explanation: 'Subtract 6 from both sides: 2x = 8, then divide by 2 to get x = 4.',
          },
          {
            id: 'q3',
            question: 'Why should you always check your solution by substituting it back?',
            options: [
              'It makes handwriting slower',
              'It verifies both sides remain equal and catches sign errors',
              'It changes the formula',
              'It is only useful for geometry',
            ],
            correctIndex: 1,
            explanation: 'Quick substitution takes 5 seconds and guarantees full marks on algebraic questions.',
          },
          {
            id: 'q4',
            question: 'Which habit saves the most marks on BEPC/GCE Mathematics papers?',
            options: [
              'Writing only the final answer with no steps',
              'Showing clear intermediate steps and framing the final answer',
              'Erasing formulas after using them',
              'Leaving units out of word problems',
            ],
            correctIndex: 1,
            explanation: 'Examiners award method marks for every justified intermediate line.',
          },
        ]
      : [
          {
            id: 'q1',
            question: `Dans « ${lesson.chapitreTitre} », quelle est la première étape avant de calculer ?`,
            options: [
              'Identifier les données connues, les unités et l’inconnue recherchée',
              'Écrire directement le résultat final au hasard',
              'Ignorer les signes négatifs et les parenthèses',
              'Passer directement à la dernière question',
            ],
            correctIndex: 0,
            explanation: 'Poser clairement les hypothèses évite la majorité des erreurs de signe et de méthode.',
          },
          {
            id: 'q2',
            question: 'Pour l’équation 3x − 5 = 10, quelle est la valeur correcte de x ?',
            options: ['x = 3', 'x = 5', 'x = 15', 'x = 1,6'],
            correctIndex: 1,
            explanation: 'On ajoute 5 des deux côtés : 3x = 15, puis on divise par 3 : x = 5.',
          },
          {
            id: 'q3',
            question: 'Pourquoi vérifier son résultat en remplaçant l’inconnue dans l’énoncé ?',
            options: [
              'Pour perdre du temps',
              'Pour confirmer l’égalité et éliminer toute erreur de calcul',
              'Pour changer les données du problème',
              'Ce n’est utile qu’en géométrie',
            ],
            correctIndex: 1,
            explanation: 'La vérification rapide sécurise les points sur les exercices d’algèbre.',
          },
          {
            id: 'q4',
            question: 'Sur une copie de BEPC, Probatoire ou Bac, qu’est-ce qui rapporte le plus de points ?',
            options: [
              'Rédiger les étapes justifiées et encadrer le résultat final',
              'Donner uniquement un nombre sans explication',
              'Oublier les unités dans les problèmes concrets',
              'Utiliser plusieurs feuilles sans numéroter',
            ],
            correctIndex: 0,
            explanation: 'Le barème valorise autant la démarche rigoureuse que le résultat final.',
          },
        ];
  }

  if (mat.includes('phys') || mat.includes('chim') || mat.includes('chem') || mat.includes('science')) {
    return lang === 'en'
      ? [
          {
            id: 'q1',
            question: `When applying a formula from "${lesson.chapitreTitre}", what must you verify first?`,
            options: [
              'All physical quantities are converted to SI units',
              'Use whichever unit looks smallest',
              'Multiply everything by 100',
              'Skip writing the formula',
            ],
            correctIndex: 0,
            explanation: 'Consistent SI units (m, kg, s, A, V, N) prevent factor-of-1000 mistakes.',
          },
          {
            id: 'q2',
            question: 'According to Ohm’s law, how is voltage U related to resistance R and current I?',
            options: ['U = R / I', 'U = I / R', 'U = R × I', 'U = R + I'],
            correctIndex: 2,
            explanation: 'U = R × I, with U in volts (V), R in ohms (Ω), and I in amperes (A).',
          },
          {
            id: 'q3',
            question: 'Why does writing the literal formula before substituting numbers matter?',
            options: [
              'Examiners award credit for the correct law even if a minor arithmetic slip occurs',
              'Numbers cannot be multiplied without it',
              'It makes the paper longer with zero points',
              'It is optional for exam scripts',
            ],
            correctIndex: 0,
            explanation: 'Always state the literal relation first, then substitute converted values.',
          },
        ]
      : [
          {
            id: 'q1',
            question: `Avant tout calcul numérique dans « ${lesson.chapitreTitre} », que faut-il vérifier ?`,
            options: [
              'Convertir toutes les grandeurs dans les unités du Système International',
              'Mélanger centimètres, mètres et kilomètres librement',
              'Supprimer les unités du résultat final',
              'Arrondir dès la première ligne',
            ],
            correctIndex: 0,
            explanation: 'Travailler en unités SI (m, kg, s, N, V, A) évite les erreurs de facteur 10 ou 1000.',
          },
          {
            id: 'q2',
            question: 'D’après la loi d’Ohm, quelle est la relation correcte entre tension U, résistance R et intensité I ?',
            options: ['U = R / I', 'U = R × I', 'U = I / R', 'U = R + I'],
            correctIndex: 1,
            explanation: 'La loi d’Ohm s’écrit U = R × I (U en volts, R en ohms, I en ampères).',
          },
          {
            id: 'q3',
            question: 'Pourquoi toujours écrire la formule littérale avant l’application numérique ?',
            options: [
              'Pour sécuriser les points de la méthode même en cas de petite erreur de calcul',
              'Parce que la calculatrice l’exige',
              'Cela ne rapporte aucun point à l’examen',
              'Pour remplacer la conclusion',
            ],
            correctIndex: 0,
            explanation: 'Le correcteur attribue une partie du barème à la formule littérale exacte.',
          },
          {
            id: 'q4',
            question: 'Comment conclure proprement un exercice de sciences ?',
            options: [
              'Avec une phrase courte, la valeur arrondie correctement et son unité',
              'Avec un nombre brut sans unité',
              'Sans relire la question posée',
              'En barrant l’application numérique',
            ],
            correctIndex: 0,
            explanation: 'Un résultat sans unité perd systématiquement une fraction des points.',
          },
        ];
  }

  // General curriculum quiz (Français, Anglais, Histoire-Géo, SVT, etc.)
  return lang === 'en'
    ? [
        {
          id: 'q1',
          question: `What is the main objective of "${lesson.titre}"?`,
          options: [
            `Master the key points of ${lesson.chapitreTitre}`,
            'Memorize random sentences without understanding',
            'Skip the chapter entirely',
            'Ignore examples given in the lesson',
          ],
          correctIndex: 0,
          explanation: `This lesson targets core exam skills inside "${lesson.chapitreTitre}".`,
        },
        {
          id: 'q2',
          question: 'Which revision method helps you retain a video lesson best?',
          options: [
            'Watching passively without pausing',
            'Summarizing 3 key ideas in your own words right after watching',
            'Playing it at maximum volume without notes',
            'Only opening the video the morning of the exam',
          ],
          correctIndex: 1,
          explanation: 'Active recall right after a lesson multiplies long-term retention.',
        },
        {
          id: 'q3',
          question: 'What should you do when a concept in the lesson feels unclear?',
          options: [
            'Rewind 10 seconds with the J key, pause, and review the study sheet',
            'Close the app and skip the subject',
            'Wait until the exam day',
            'Ignore the worked example',
          ],
          correctIndex: 0,
          explanation: 'Short targeted rewinds plus the downloadable revision sheet clear up confusion fast.',
        },
      ]
    : [
        {
          id: 'q1',
          question: `Quel est l’objectif principal de la leçon « ${lesson.titre} » ?`,
          options: [
            `Maîtriser les notions clés du chapitre « ${lesson.chapitreTitre} »`,
            'Lire le titre sans analyser les exemples',
            'Sauter directement aux commentaires',
            'Apprendre uniquement les numéros de page',
          ],
          correctIndex: 0,
          explanation: `Chaque vidéo cible une compétence précise du chapitre « ${lesson.chapitreTitre} ».`,
        },
        {
          id: 'q2',
          question: 'Quelle habitude fixe le mieux le cours en mémoire après la vidéo ?',
          options: [
            'Regarder la vidéo en faisant autre chose',
            'Noter 3 idées clés avec ses propres mots et faire le mini-QCM',
            'Fermer immédiatement sans relire la fiche',
            'Attendre la veille de l’examen pour commencer',
          ],
          correctIndex: 1,
          explanation: 'La synthèse active juste après le visionnage consolide durablement la leçon.',
        },
        {
          id: 'q3',
          question: 'Que faire si un passage semble trop rapide ?',
          options: [
            'Revenir de 10s (touche J), passer en 0.75x et ouvrir la fiche de révision',
            'Abandonner la matière',
            'Passer à une autre classe',
            'Éviter les exercices d’application',
          ],
          correctIndex: 0,
          explanation: 'La vitesse réglable et les raccourcis clavier facilitent l’apprentissage à ton rythme.',
        },
      ];
}

export function downloadOfflineStudySheet(lesson: LeconEnrichie, lang: 'fr' | 'en'): void {
  const chapters = getLessonChapters(lesson, lang);
  const quiz = getLessonQuiz(lesson, lang);
  const title = lang === 'en' ? `Study Sheet — ${lesson.titre}` : `Fiche de révision — ${lesson.titre}`;

  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(title)}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; max-width: 760px; margin: 0 auto; padding: 32px 20px; line-height: 1.55; }
  header { border-bottom: 2px solid #2563eb; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; gap: 12px; align-items: start; }
  .brand { font-weight: 800; color: #0f172a; font-size: 18px; } .brand span { color: #2563eb; }
  .meta { color: #475569; font-size: 13px; margin: 4px 0 0; }
  h1 { font-size: 24px; margin: 12px 0 6px; }
  h2 { font-size: 16px; margin: 28px 0 10px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; }
  ul, ol { padding-left: 20px; } li { margin: 6px 0; }
  .btn { background: #2563eb; color: #fff; border: 0; border-radius: 8px; padding: 8px 14px; font-weight: 600; cursor: pointer; font-size: 13px; }
  .tip { background: #eff6ff; border-left: 3px solid #2563eb; padding: 12px 14px; border-radius: 6px; margin-top: 16px; font-size: 14px; }
  @media print { .no-print { display: none; } body { padding: 0; } }
</style>
</head>
<body>
  <header>
    <div>
      <div class="brand">Savoir<span>+</span></div>
      <p class="meta">${escapeHtml(lesson.systemeNom)} · ${escapeHtml(lesson.cycleNom)} · ${escapeHtml(lesson.classeNom)} · ${escapeHtml(lesson.matiereNom)}</p>
    </div>
    <button class="btn no-print" onclick="window.print()">${lang === 'en' ? 'Save as PDF / Print' : 'Enregistrer en PDF / Imprimer'}</button>
  </header>
  <h1>${escapeHtml(lesson.titre)}</h1>
  <p class="meta">${escapeHtml(lesson.chapitreTitre)} · ${escapeHtml(lesson.auteur)}</p>
  <p>${escapeHtml(lesson.description)}</p>
  <h2>${lang === 'en' ? 'Lesson outline' : 'Plan de la leçon'}</h2>
  <ul>
    ${chapters.map((c) => `<li><strong>${formatSec(c.seconds)}</strong> — ${escapeHtml(c.title)} <span style="color:#64748b">(${escapeHtml(c.hint)})</span></li>`).join('')}
  </ul>
  <div class="tip">
    <strong>${lang === 'en' ? 'Exam tip' : 'Conseil d’examen'} :</strong>
    ${
      lang === 'en'
        ? 'Re-do the worked example on blank paper without looking at the video, then verify every unit and intermediate step.'
        : 'Refais l’exemple résolu sur une feuille blanche sans regarder la vidéo, puis vérifie chaque unité et chaque étape intermédiaire.'
    }
  </div>
  <h2>${lang === 'en' ? 'Self-check questions' : 'Auto-évaluation (Mini-QCM)'}</h2>
  <ol>
    ${quiz
      .map(
        (q) =>
          `<li><strong>${escapeHtml(q.question)}</strong><br/><span style="color:#0f766e">${
            lang === 'en' ? 'Answer' : 'Réponse'
          } : ${escapeHtml(q.options[q.correctIndex])}</span> — <span style="color:#475569">${escapeHtml(q.explanation)}</span></li>`
      )
      .join('')}
  </ol>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = lesson.titre
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  a.href = url;
  a.download = `fiche-savoirplus-${safeName || lesson.id}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadExamSheet(paper: ExamPaperItem, lang: 'fr' | 'en'): void {
  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(paper.exam)} ${paper.year} — ${escapeHtml(paper.subject)}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; max-width: 760px; margin: 0 auto; padding: 32px 20px; line-height: 1.6; }
  header { border-bottom: 2px solid #2563eb; padding-bottom: 14px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: start; }
  .brand { font-weight: 800; font-size: 18px; } .brand span { color: #2563eb; }
  h1 { font-size: 22px; margin: 8px 0 4px; }
  h2 { font-size: 15px; margin: 24px 0 8px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
  .btn { background: #2563eb; color: #fff; border: 0; border-radius: 8px; padding: 8px 14px; font-weight: 600; cursor: pointer; }
  @media print { .no-print { display: none; } body { padding: 0; } }
</style>
</head>
<body>
  <header>
    <div>
      <div class="brand">Savoir<span>+</span> · ${escapeHtml(paper.exam)} ${paper.year}</div>
      <p style="color:#475569;font-size:13px;margin:4px 0 0">${escapeHtml(paper.subject)} · ${escapeHtml(paper.durationLabel)}</p>
    </div>
    <button class="btn no-print" onclick="window.print()">${lang === 'en' ? 'Print / PDF' : 'Imprimer / PDF'}</button>
  </header>
  <h1>${escapeHtml(paper.title)}</h1>
  <h2>${lang === 'en' ? 'Problem statement' : 'Énoncé'}</h2>
  <p>${escapeHtml(paper.statement)}</p>
  <h2>${lang === 'en' ? 'Worked solution' : 'Corrigé détaillé'}</h2>
  <ol>${paper.solutionSteps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `annale-${paper.exam.toLowerCase().replace(/\s+/g, '-')}-${paper.year}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function formatSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const EXAM_PAPERS: ExamPaperItem[] = [
  {
    id: 'ann-bepc-math-2025',
    exam: 'BEPC',
    system: 'francophone',
    year: 2025,
    subject: 'Mathématiques',
    title: 'Calcul numérique, factorisation & théorème de Thalès',
    durationLabel: '2h00 · Coef 4',
    statement:
      'On donne A(x) = (2x − 3)² − (2x − 3)(x + 1). 1) Développer et réduire A(x). 2) Factoriser A(x). 3) Résoudre A(x) = 0.',
    solutionSteps: [
      'Développement : (4x² − 12x + 9) − (2x² + 2x − 3x − 3) = 4x² − 12x + 9 − 2x² + x + 3 = 2x² − 11x + 12.',
      'Factorisation : facteur commun (2x − 3). A(x) = (2x − 3)[(2x − 3) − (x + 1)] = (2x − 3)(x − 4).',
      'Équation produit nul : 2x − 3 = 0 ou x − 4 = 0, donc x = 3/2 ou x = 4. Solutions : S = {3/2 ; 4}.',
    ],
  },
  {
    id: 'ann-bepc-pc-2025',
    exam: 'BEPC',
    system: 'francophone',
    year: 2025,
    subject: 'Physique-Chimie',
    title: 'Loi d’Ohm et puissance électrique domestique',
    durationLabel: '2h00 · Coef 2',
    statement:
      'Un résistor de résistance R = 50 Ω est traversé par un courant I = 0,4 A pendant 10 minutes. Calculer la tension U, la puissance P et l’énergie E consommée.',
    solutionSteps: [
      'Tension aux bornes : U = R × I = 50 × 0,4 = 20 V.',
      'Puissance dissipée : P = U × I = 20 × 0,4 = 8 W.',
      'Conversion du temps : t = 10 × 60 = 600 s. Énergie : E = P × t = 8 × 600 = 4 800 J.',
    ],
  },
  {
    id: 'ann-prob-math-2025',
    exam: 'Probatoire',
    system: 'francophone',
    year: 2025,
    subject: 'Mathématiques',
    title: 'Équations du second degré et étude de fonction',
    durationLabel: '3h00 · Série C/D',
    statement:
      'Résoudre dans ℝ l’équation 2x² − 5x + 2 = 0 puis en déduire le signe du trinôme P(x) = 2x² − 5x + 2.',
    solutionSteps: [
      'Discriminant : Δ = b² − 4ac = (−5)² − 4(2)(2) = 25 − 16 = 9 > 0, donc √Δ = 3.',
      'Racines : x₁ = (5 − 3) / 4 = 1/2 et x₂ = (5 + 3) / 4 = 2.',
      'Signe : le coefficient a = 2 est positif. P(x) > 0 sur ]−∞ ; 1/2[ ∪ ]2 ; +∞[, P(x) < 0 sur ]1/2 ; 2[.',
    ],
  },
  {
    id: 'ann-bac-math-2025',
    exam: 'Baccalauréat',
    system: 'francophone',
    year: 2025,
    subject: 'Mathématiques',
    title: 'Fonction exponentielle, dérivée et primitive',
    durationLabel: '4h00 · Série D/C',
    statement:
      'Soit f(x) = (x − 1)eˣ sur ℝ. 1) Calculer f’(x) et dresser le tableau de variations. 2) Calculer la limite en −∞ et +∞.',
    solutionSteps: [
      'Dérivée d’un produit : f’(x) = 1·eˣ + (x − 1)eˣ = x·eˣ.',
      'Comme eˣ > 0 pour tout x ∈ ℝ, f’(x) a le signe de x : décroissante sur ]−∞ ; 0], croissante sur [0 ; +∞[, minimum f(0) = −1.',
      'Limites : en +∞, f(x) → +∞ ; en −∞, par croissance comparée x·eˣ → 0 et −eˣ → 0, donc f(x) → 0.',
    ],
  },
  {
    id: 'ann-gceo-math-2025',
    exam: 'GCE O-Level',
    system: 'anglophone',
    year: 2025,
    subject: 'Mathematics',
    title: 'Simultaneous equations & quadratic factorization',
    durationLabel: '2h30 · Paper 2',
    statement:
      'Solve the simultaneous equations: 2x + y = 7 and x − y = 2. Then verify your answer by substitution.',
    solutionSteps: [
      'Add both equations to eliminate y: (2x + y) + (x − y) = 7 + 2 ⇒ 3x = 9 ⇒ x = 3.',
      'Substitute x = 3 into x − y = 2: 3 − y = 2 ⇒ y = 1.',
      'Check in the first equation: 2(3) + 1 = 7 ✓. Solution: (3, 1).',
    ],
  },
  {
    id: 'ann-gcea-phy-2025',
    exam: 'GCE A-Level',
    system: 'anglophone',
    year: 2025,
    subject: 'Physics',
    title: 'Kinematics & Newton’s Second Law',
    durationLabel: '3h00 · Paper 2',
    statement:
      'A 4.0 kg block starts from rest and accelerates uniformly under a net horizontal force of 12 N. Calculate its acceleration and velocity after 5.0 s.',
    solutionSteps: [
      'Newton’s second law: a = F_net / m = 12 / 4.0 = 3.0 m·s⁻².',
      'Kinematics equation: v = u + at = 0 + (3.0)(5.0) = 15 m·s⁻¹.',
      'Optional distance check: s = ut + ½at² = 0.5 × 3 × 25 = 37.5 m.',
    ],
  },
];

export const FORMULAS_AND_NOTIONS: FormulaNotionItem[] = [
  {
    id: 'f-pythagore',
    subject: 'Mathématiques',
    level: '6e – 3e / Form 2–5',
    title: 'Théorème de Pythagore',
    expression: 'BC² = AB² + AC²',
    explanation: 'Dans un triangle rectangle en A, le carré de l’hypoténuse est égal à la somme des carrés des deux autres côtés.',
    keywords: ['triangle', 'rectangle', 'hypoténuse', 'géométrie', 'pythagoras'],
  },
  {
    id: 'f-id-rem',
    subject: 'Mathématiques',
    level: '4e – Tle / Form 3–US',
    title: 'Identités remarquables',
    expression: '(a + b)² = a² + 2ab + b²  |  (a − b)² = a² − 2ab + b²  |  a² − b² = (a − b)(a + b)',
    explanation: 'Indispensables pour développer et factoriser rapidement au BEPC, Probatoire, Bac et GCE.',
    keywords: ['algèbre', 'factoriser', 'développer', 'binomial', 'identités'],
  },
  {
    id: 'f-delta',
    subject: 'Mathématiques',
    level: '1re – Tle / LS–US',
    title: 'Discriminant du second degré',
    expression: 'Δ = b² − 4ac   ;   x = (−b ± √Δ) / (2a)',
    explanation: 'Permet de résoudre ax² + bx + c = 0 lorsque Δ ≥ 0.',
    keywords: ['équation', 'racines', 'trinôme', 'quadratic', 'delta'],
  },
  {
    id: 'f-ohm',
    subject: 'Physique-Chimie',
    level: '4e – Tle / Form 3–US',
    title: 'Loi d’Ohm & Puissance',
    expression: 'U = R × I   |   P = U × I   |   E = P × t',
    explanation: 'U en Volts (V), R en Ohms (Ω), I en Ampères (A), P en Watts (W), E en Joules (J).',
    keywords: ['électricité', 'tension', 'résistance', 'courant', 'watt', 'joule', 'ohm'],
  },
  {
    id: 'f-newton',
    subject: 'Physique-Chimie',
    level: '2nde – Tle / A-Level',
    title: 'Deuxième loi de Newton',
    expression: '∑F⃗ = m · a⃗',
    explanation: 'La somme vectorielle des forces extérieures appliquées à un solide est égale au produit de sa masse par son accélération.',
    keywords: ['force', 'masse', 'accélération', 'mécanique', 'dynamique', 'newton'],
  },
  {
    id: 'f-vitesse',
    subject: 'Physique-Chimie',
    level: '6e – Tle / Form 1–5',
    title: 'Vitesse moyenne',
    expression: 'v = d / t',
    explanation: 'Convertis d en mètres (m) et t en secondes (s) pour obtenir v en m/s. Pour passer en km/h, multiplie par 3,6.',
    keywords: ['distance', 'temps', 'mouvement', 'speed', 'km/h'],
  },
  {
    id: 'f-svt-cell',
    subject: 'SVT / Biology',
    level: '6e – Tle / Form 1–US',
    title: 'Photosynthèse (bilan global)',
    expression: '6 CO₂ + 6 H₂O + lumière → C₆H₁₂O₆ + 6 O₂',
    explanation: 'Les plantes vertes transforment le dioxyde de carbone et l’eau en glucose et dioxygène grâce à la chlorophylle.',
    keywords: ['plante', 'chlorophylle', 'glucose', 'oxygène', 'photosynthesis', 'svt'],
  },
  {
    id: 'f-fr-accord',
    subject: 'Français / English',
    level: '6e – Tle / All levels',
    title: 'Accord du participe passé avec « avoir »',
    expression: 'COD placé avant le verbe → accord en genre et en nombre',
    explanation: 'Exemple : « Les leçons que j’ai révisées ». Si le COD est après ou absent, le participe reste invariable.',
    keywords: ['grammaire', 'orthographe', 'participe', 'avoir', 'accord'],
  },
];
