import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { hashPassword, store, verifyPassword, type UserRecord } from './server/store.ts';
import type { ChapterProgressItem } from './src/types.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

interface JwtPayload {
  sub: string;
  role: 'eleve' | 'admin';
  exp: number;
}

interface AuthedRequest extends Request {
  user?: UserRecord;
}

function signToken(user: UserRecord): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload: JwtPayload = {
    sub: user.id,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

function verifyToken(token: string): JwtPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts;
    const expected = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8')) as JwtPayload;
    if (!payload.sub || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

function getOptionalUser(req: AuthedRequest): UserRecord | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const payload = verifyToken(authHeader.slice(7).trim());
  if (!payload) return null;
  const user = store.db.users.find((u) => u.id === payload.sub && u.role === payload.role);
  if (!user || !user.actif) return null;
  return user;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const user = getOptionalUser(req);
  if (!user) {
    res.status(401).json({ error: 'Authentification requise. Veuillez vous connecter.' });
    return;
  }
  req.user = user;
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // --- VITRINE & PUBLIC ---
  app.get('/api/vitrine', (_req, res) => {
    const published = store.db.lecons
      .filter((l) => l.statut === 'publiee')
      .sort((a, b) => (b.datePublication || '').localeCompare(a.datePublication || ''))
      .map((l) => {
        const enriched = store.enrichLesson(l, null);
        return {
          ...enriched,
          // Expose sample playback URL only for free classes/lessons so visitors can preview safely
          fichierVideo: enriched.reserveeAbonnes ? '' : enriched.fichierVideo,
        };
      });

    res.json({
      taxonomie: {
        systemes: store.db.systemes,
        cycles: store.db.cycles,
        classes: store.db.classes,
        matieres: store.db.matieres,
        chapitres: store.db.chapitres,
      },
      apercuLecons: published,
      formules: store.db.formules,
    });
  });

  app.get('/api/catalogue/taxonomie', (_req, res) => {
    res.json({
      systemes: store.db.systemes,
      cycles: [...store.db.cycles].sort((a, b) => a.ordre - b.ordre),
      classes: [...store.db.classes].sort((a, b) => a.ordre - b.ordre),
      matieres: store.db.matieres,
      chapitres: [...store.db.chapitres].sort((a, b) => a.ordre - b.ordre),
    });
  });

  // --- AUTHENTIFICATION ---
  app.post('/api/auth/inscription', (req, res) => {
    const { nom, prenom, courriel, motDePasse, classeId } = req.body as Record<string, unknown>;
    if (
      typeof nom !== 'string' ||
      typeof prenom !== 'string' ||
      typeof courriel !== 'string' ||
      typeof motDePasse !== 'string' ||
      typeof classeId !== 'string'
    ) {
      res.status(400).json({ error: 'Veuillez renseigner tous les champs obligatoires.' });
      return;
    }
    const cleanEmail = courriel.trim().toLowerCase();
    if (!nom.trim() || !prenom.trim()) {
      res.status(400).json({ error: 'Le nom et le prénom sont obligatoires.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: 'Adresse électronique invalide.' });
      return;
    }
    if (motDePasse.length < 8) {
      res.status(400).json({ error: 'Le mot de passe doit contenir au moins 8 caractères.' });
      return;
    }
    if (store.db.users.some((u) => u.courriel.toLowerCase() === cleanEmail)) {
      res.status(409).json({ error: 'Un compte existe déjà avec cette adresse électronique.' });
      return;
    }
    const classe = store.db.classes.find((c) => c.id === classeId);
    if (!classe) {
      res.status(400).json({ error: 'La classe sélectionnée est introuvable.' });
      return;
    }

    const user: UserRecord = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      nom: nom.trim(),
      prenom: prenom.trim(),
      courriel: cleanEmail,
      passwordHash: hashPassword(motDePasse),
      role: 'eleve',
      actif: true,
      classeId: classe.id,
      dateInscription: new Date().toISOString(),
    };
    store.db.users.push(user);
    store.save();

    res.status(201).json({
      token: signToken(user),
      user: store.toPublicUser(user, true),
    });
  });

  app.post('/api/auth/connexion', (req, res) => {
    const { courriel, motDePasse } = req.body as Record<string, unknown>;
    if (typeof courriel !== 'string' || typeof motDePasse !== 'string') {
      res.status(400).json({ error: 'Adresse électronique et mot de passe requis.' });
      return;
    }
    const cleanEmail = courriel.trim().toLowerCase();

    const user = store.db.users.find(
      (u) => (u.role === 'eleve' || u.role === 'admin') && u.courriel.toLowerCase() === cleanEmail
    );
    if (!user || !user.passwordHash || !verifyPassword(motDePasse, user.passwordHash)) {
      res.status(401).json({ error: 'Identifiants incorrects. Vérifiez votre courriel et votre mot de passe.' });
      return;
    }
    if (!user.actif) {
      res.status(403).json({ error: 'Ce compte est désactivé.' });
      return;
    }

    res.json({
      token: signToken(user),
      user: store.toPublicUser(user, true),
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({ user: store.toPublicUser(req.user!, true) });
  });

  // --- PROFIL ---
  app.get('/api/profil', requireAuth, (req: AuthedRequest, res) => {
    res.json({ user: store.toPublicUser(req.user!, true) });
  });

  app.put('/api/profil', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    const { nom, prenom, classeId, motDePasse } = req.body as Record<string, unknown>;

    if (typeof nom === 'string' && nom.trim()) user.nom = nom.trim();
    if (typeof prenom === 'string' && prenom.trim()) user.prenom = prenom.trim();

    if (typeof classeId === 'string') {
      const cls = store.db.classes.find((c) => c.id === classeId);
      if (!cls) {
        res.status(400).json({ error: 'Classe invalide.' });
        return;
      }
      user.classeId = cls.id;
    }

    if (typeof motDePasse === 'string' && motDePasse.length > 0) {
      if (motDePasse.length < 8) {
        res.status(400).json({ error: 'Le nouveau mot de passe doit contenir au moins 8 caractères.' });
        return;
      }
      user.passwordHash = hashPassword(motDePasse);
    }

    store.save();
    res.json({ user: store.toPublicUser(user, true) });
  });

  // --- ACCUEIL & CATALOGUE ÉLÈVE (STRICTEMENT ADAPTÉS À LA CLASSE / CYCLE DE L'UTILISATEUR) ---
  app.get('/api/accueil', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    const classLessons = store.db.lecons
      .filter((l) => l.statut === 'publiee')
      .map((l) => store.enrichLesson(l, user))
      .filter((l) => l.classeId === user.classeId)
      .sort((a, b) => (b.datePublication || '').localeCompare(a.datePublication || ''));

    const enCours = classLessons
      .filter((l) => l.progression && l.progression.dernierePosition > 0 && !l.progression.terminee)
      .sort((a, b) =>
        (b.progression?.dateMiseAJour || '').localeCompare(a.progression?.dateMiseAJour || '')
      );

    res.json({
      nouveautesClasse: classLessons,
      enCours,
      hasActiveSubscription: store.hasActiveSubscription(user.id),
    });
  });

  app.get('/api/catalogue/lecons', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    const { matiereId, chapitreId, page = '1', limit = '12' } =
      req.query as Record<string, string>;

    // Scoped strictly to the authenticated student's class & cycle
    let items = store.db.lecons
      .filter((l) => l.statut === 'publiee')
      .map((l) => store.enrichLesson(l, user))
      .filter((l) => l.classeId === user.classeId);

    if (matiereId) items = items.filter((l) => l.matiereId === matiereId);
    if (chapitreId) items = items.filter((l) => l.chapitreId === chapitreId);

    items.sort((a, b) => (b.datePublication || '').localeCompare(a.datePublication || ''));

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(24, Math.max(1, Number(limit) || 12));
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / limitNum));
    const sliced = items.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    res.json({
      lecons: sliced,
      pagination: { page: pageNum, limit: limitNum, total, totalPages },
    });
  });

  app.get('/api/recherche', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    const {
      q = '',
      matiereId = '',
      chapitreId = '',
      acces = '',
      progression = '',
      sort = 'recent',
      page = '1',
      limit = '12',
    } = req.query as Record<string, string>;

    const query = q.trim().toLowerCase();
    // Scoped strictly to the authenticated student's class & cycle
    let items = store.db.lecons
      .filter((l) => l.statut === 'publiee')
      .map((l) => store.enrichLesson(l, user))
      .filter((l) => l.classeId === user.classeId);

    if (query) {
      items = items.filter(
        (l) =>
          l.titre.toLowerCase().includes(query) ||
          l.description.toLowerCase().includes(query) ||
          l.chapitreTitre.toLowerCase().includes(query) ||
          l.matiereNom.toLowerCase().includes(query)
      );
    }
    if (matiereId) items = items.filter((l) => l.matiereId === matiereId);
    if (chapitreId) items = items.filter((l) => l.chapitreId === chapitreId);
    if (acces === 'gratuit') items = items.filter((l) => !l.reserveeAbonnes);
    if (acces === 'abonne') items = items.filter((l) => Boolean(l.reserveeAbonnes));
    if (progression === 'terminees') items = items.filter((l) => Boolean(l.progression?.terminee));
    if (progression === 'en_cours') {
      items = items.filter((l) => Boolean(l.progression && !l.progression.terminee));
    }

    if (sort === 'populaire') {
      items.sort((a, b) => b.nombreVues - a.nombreVues);
    } else if (sort === 'duree_asc') {
      items.sort((a, b) => a.duree - b.duree);
    } else if (sort === 'duree_desc') {
      items.sort((a, b) => b.duree - a.duree);
    } else {
      items.sort((a, b) => (b.datePublication || '').localeCompare(a.datePublication || ''));
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(24, Math.max(1, Number(limit) || 12));
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / limitNum));
    const sliced = items.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    res.json({
      lecons: sliced,
      pagination: { page: pageNum, limit: limitNum, total, totalPages },
    });
  });

  // --- LECTURE & INTERACTIONS ---
  app.get('/api/lecons/:id', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    const lecon = store.db.lecons.find((l) => l.id === req.params.id && l.statut === 'publiee');
    if (!lecon) {
      res.status(404).json({ error: 'Leçon introuvable.' });
      return;
    }

    const enriched = store.enrichLesson(lecon, user);
    if (enriched.classeId !== user.classeId) {
      res.status(403).json({
        error: 'Cette leçon ne correspond pas à votre classe actuelle.',
      });
      return;
    }

    if (!enriched.lockedForUser) {
      lecon.nombreVues += 1;
      store.save();
    } else {
      enriched.fichierVideo = '';
    }

    const commentaires = store.db.commentaires
      .filter((c) => c.leconId === lecon.id && !c.masque)
      .sort((a, b) => b.date.localeCompare(a.date));

    const suggestions = store.db.lecons
      .filter((l) => l.id !== lecon.id && l.statut === 'publiee')
      .map((l) => store.enrichLesson(l, user))
      .filter((l) => l.classeId === user.classeId)
      .slice(0, 4);

    res.json({
      lecon: { ...enriched, nombreVues: lecon.nombreVues },
      commentaires,
      suggestions,
    });
  });

  app.put('/api/lecons/:id/progression', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    const lecon = store.db.lecons.find((l) => l.id === req.params.id && l.statut === 'publiee');
    if (!lecon) {
      res.status(404).json({ error: 'Leçon introuvable.' });
      return;
    }
    const { dernierePosition, dureeTotale } = req.body as Record<string, unknown>;
    const pos = Math.max(0, Number(dernierePosition) || 0);
    const totalDur = Math.max(1, Number(dureeTotale) || lecon.duree || 30);
    if (dureeTotale && Number(dureeTotale) > 0 && lecon.duree !== Math.round(Number(dureeTotale))) {
      lecon.duree = Math.round(Number(dureeTotale));
    }

    const completed = pos >= totalDur * 0.9;
    let prog = store.db.progressions.find((p) => p.userId === user.id && p.leconId === lecon.id);
    if (prog) {
      prog.dernierePosition = Math.round(pos);
      prog.terminee = prog.terminee || completed;
      prog.dateMiseAJour = new Date().toISOString();
    } else {
      prog = {
        userId: user.id,
        leconId: lecon.id,
        dernierePosition: Math.round(pos),
        terminee: completed,
        dateMiseAJour: new Date().toISOString(),
      };
      store.db.progressions.push(prog);
    }
    store.save();
    res.json({ progression: prog });
  });

  app.post('/api/lecons/:id/jaime', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    const lecon = store.db.lecons.find((l) => l.id === req.params.id && l.statut === 'publiee');
    if (!lecon) {
      res.status(404).json({ error: 'Leçon introuvable.' });
      return;
    }
    const exists = store.db.jaimes.some((j) => j.userId === user.id && j.leconId === lecon.id);
    if (!exists) {
      store.db.jaimes.push({ userId: user.id, leconId: lecon.id, date: new Date().toISOString() });
      store.save();
    }
    const likesCount = store.db.jaimes.filter((j) => j.leconId === lecon.id).length;
    res.json({ likedByMe: true, likesCount });
  });

  app.delete('/api/lecons/:id/jaime', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    store.db.jaimes = store.db.jaimes.filter(
      (j) => !(j.userId === user.id && j.leconId === req.params.id)
    );
    store.save();
    const likesCount = store.db.jaimes.filter((j) => j.leconId === req.params.id).length;
    res.json({ likedByMe: false, likesCount });
  });

  app.post('/api/lecons/:id/commentaires', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    const lecon = store.db.lecons.find((l) => l.id === req.params.id && l.statut === 'publiee');
    if (!lecon) {
      res.status(404).json({ error: 'Leçon introuvable.' });
      return;
    }
    const { texte } = req.body as Record<string, unknown>;
    if (typeof texte !== 'string' || !texte.trim()) {
      res.status(400).json({ error: 'Le commentaire ne peut pas être vide.' });
      return;
    }
    const cleanText = texte.trim();
    if (cleanText.length > 500) {
      res.status(400).json({ error: 'Le commentaire ne doit pas dépasser 500 caractères.' });
      return;
    }

    const comment = {
      id: `com-${crypto.randomUUID().slice(0, 8)}`,
      texte: cleanText,
      date: new Date().toISOString(),
      masque: false,
      userId: user.id,
      userNom: `${user.prenom} ${user.nom}`,
      leconId: lecon.id,
    };
    store.db.commentaires.unshift(comment);
    store.save();
    res.status(201).json({ commentaire: comment });
  });

  app.delete('/api/commentaires/:id', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    const comment = store.db.commentaires.find((c) => c.id === req.params.id);
    if (!comment) {
      res.status(404).json({ error: 'Commentaire introuvable.' });
      return;
    }
    if (comment.userId !== user.id) {
      res.status(403).json({ error: 'Vous ne pouvez supprimer que vos propres commentaires.' });
      return;
    }
    store.db.commentaires = store.db.commentaires.filter((c) => c.id !== comment.id);
    store.save();
    res.json({ ok: true });
  });

  // --- À REGARDER PLUS TARD ---
  app.get('/api/plus-tard', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    const entries = store.db.aRegarderPlusTard
      .filter((w) => w.userId === user.id)
      .sort((a, b) => b.dateAjout.localeCompare(a.dateAjout));

    const lecons = entries
      .map((e) => store.db.lecons.find((l) => l.id === e.leconId && l.statut === 'publiee'))
      .filter((l): l is NonNullable<typeof l> => Boolean(l))
      .map((l) => store.enrichLesson(l, user))
      .filter((l) => l.classeId === user.classeId);

    res.json({ lecons });
  });

  app.post('/api/plus-tard/:leconId', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    const lecon = store.db.lecons.find((l) => l.id === req.params.leconId && l.statut === 'publiee');
    if (!lecon) {
      res.status(404).json({ error: 'Leçon introuvable.' });
      return;
    }
    if (!store.db.aRegarderPlusTard.some((w) => w.userId === user.id && w.leconId === lecon.id)) {
      store.db.aRegarderPlusTard.push({
        userId: user.id,
        leconId: lecon.id,
        dateAjout: new Date().toISOString(),
      });
      store.save();
    }
    res.json({ inWatchLater: true });
  });

  app.delete('/api/plus-tard/:leconId', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    store.db.aRegarderPlusTard = store.db.aRegarderPlusTard.filter(
      (w) => !(w.userId === user.id && w.leconId === req.params.leconId)
    );
    store.save();
    res.json({ inWatchLater: false });
  });

  // --- HISTORIQUE & PROGRESSION (SCOPED TO USER CLASS) ---
  app.get('/api/historique', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    const userProgs = store.db.progressions
      .filter((p) => p.userId === user.id)
      .sort((a, b) => b.dateMiseAJour.localeCompare(a.dateMiseAJour));

    const historique = userProgs
      .map((p) => store.db.lecons.find((l) => l.id === p.leconId && l.statut === 'publiee'))
      .filter((l): l is NonNullable<typeof l> => Boolean(l))
      .map((l) => store.enrichLesson(l, user))
      .filter((l) => l.classeId === user.classeId);

    const chapterProgress: ChapterProgressItem[] = store.db.chapitres
      .map((chap) => {
        const chapLessons = store.db.lecons.filter(
          (l) => l.chapitreId === chap.id && l.statut === 'publiee'
        );
        if (chapLessons.length === 0) return null;
        const mat = store.db.matieres.find((m) => m.id === chap.matiereId);
        const cls = mat ? store.db.classes.find((c) => c.id === mat.classeId) : undefined;
        if (!cls || cls.id !== user.classeId) return null;

        const completedCount = chapLessons.filter((l) =>
          userProgs.some((p) => p.leconId === l.id && p.terminee)
        ).length;

        return {
          chapitreId: chap.id,
          chapitreTitre: chap.titre,
          matiereNom: mat?.nom ?? 'Matière',
          classeNom: cls.nom,
          totalLecons: chapLessons.length,
          leconsTerminees: completedCount,
          pourcentage: Math.round((completedCount / chapLessons.length) * 100),
        };
      })
      .filter((item): item is ChapterProgressItem => Boolean(item));

    res.json({ historique, chapterProgress });
  });

  // --- ABONNEMENT MOBILE MONEY SIMULÉ ---
  app.get('/api/abonnements', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    const hasActive = store.hasActiveSubscription(user.id);
    const abonnements = store.db.abonnements
      .filter((a) => a.userId === user.id)
      .sort((a, b) => b.dateDebut.localeCompare(a.dateDebut));
    const paiements = store.db.paiements
      .filter((p) => p.userId === user.id)
      .sort((a, b) => b.date.localeCompare(a.date));

    res.json({
      formules: store.db.formules,
      abonnements,
      paiements,
      hasActiveSubscription: hasActive,
    });
  });

  app.post('/api/abonnements', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    const { formuleId, numeroMobileMoney, operateur } = req.body as Record<string, unknown>;
    const formule = store.db.formules.find((f) => f.id === formuleId);
    if (!formule) {
      res.status(400).json({ error: 'Formule d’abonnement invalide.' });
      return;
    }
    if (typeof numeroMobileMoney !== 'string') {
      res.status(400).json({ error: 'Numéro Mobile Money requis.' });
      return;
    }
    const cleanPhone = numeroMobileMoney.replace(/\s+/g, '');
    if (!/^6\d{8}$/.test(cleanPhone)) {
      res.status(400).json({
        error: 'Numéro Mobile Money invalide. Format attendu : 9 chiffres commençant par 6 (ex. 677123456).',
      });
      return;
    }
    const op = operateur === 'Orange Money' ? 'Orange Money' : 'MTN MoMo';
    const ref = `MOMO-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const now = new Date();

    if (cleanPhone.endsWith('00')) {
      const refusedPay = {
        id: `pay-${crypto.randomUUID().slice(0, 8)}`,
        abonnementId: '',
        userId: user.id,
        montant: formule.montant,
        date: now.toISOString(),
        numeroMobileMoney: cleanPhone,
        operateur: op as 'MTN MoMo' | 'Orange Money',
        reference: ref,
        statut: 'refuse' as const,
      };
      store.db.paiements.unshift(refusedPay);
      store.save();
      res.status(402).json({
        error: 'Paiement refusé par l’opérateur simulé (solde insuffisant). Astuce : utilisez un numéro ne se terminant pas par 00.',
        paiement: refusedPay,
      });
      return;
    }

    const end = new Date(now.getTime() + formule.dureeJours * 86400_000);
    const subId = `sub-${crypto.randomUUID().slice(0, 8)}`;
    const abonnement = {
      id: subId,
      userId: user.id,
      formuleId: formule.id,
      formuleNom: formule.nom,
      montant: formule.montant,
      dateDebut: now.toISOString(),
      dateFin: end.toISOString(),
      statut: 'actif' as const,
    };
    const paiement = {
      id: `pay-${crypto.randomUUID().slice(0, 8)}`,
      abonnementId: subId,
      userId: user.id,
      montant: formule.montant,
      date: now.toISOString(),
      numeroMobileMoney: cleanPhone,
      operateur: op as 'MTN MoMo' | 'Orange Money',
      reference: ref,
      statut: 'confirme' as const,
    };

    store.db.abonnements.unshift(abonnement);
    store.db.paiements.unshift(paiement);
    store.save();

    res.status(201).json({ abonnement, paiement });
  });

  app.patch('/api/abonnements/:id', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    const sub = store.db.abonnements.find((a) => a.id === req.params.id && a.userId === user.id);
    if (!sub) {
      res.status(404).json({ error: 'Abonnement introuvable.' });
      return;
    }
    const { action } = req.body as Record<string, unknown>;
    if (action === 'resilier') {
      sub.statut = 'resilie';
      store.save();
      res.json({ abonnement: sub });
      return;
    }
    if (action === 'reactiver') {
      if (new Date(sub.dateFin).getTime() <= Date.now()) {
        const formule = store.db.formules.find((f) => f.id === sub.formuleId);
        const days = formule?.dureeJours ?? 30;
        sub.dateDebut = new Date().toISOString();
        sub.dateFin = new Date(Date.now() + days * 86400_000).toISOString();
      }
      sub.statut = 'actif';
      store.save();
      res.json({ abonnement: sub });
      return;
    }
    res.status(400).json({ error: 'Action invalide.' });
  });

  // --- VITE / STATIC FRONTEND ---
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    app.get('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const htmlPath = path.resolve(process.cwd(), 'index.html');
        let html = fs.readFileSync(htmlPath, 'utf-8');
        html = await vite.transformIndexHtml(req.originalUrl, html);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e) {
        next(e);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Savoir+ server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
