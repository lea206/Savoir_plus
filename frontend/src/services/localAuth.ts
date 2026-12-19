import { classesEducatives, cyclesEducatifs, systemesEducatifs } from '../data/niveaux.ts';
import type { UserPublic, UserRole } from '../types.ts';

interface LocalAccount {
  id: string;
  nom: string;
  prenom: string;
  courriel: string;
  motDePasse: string;
  role: UserRole;
  actif: boolean;
  classeId: string;
  dateInscription: string;
}

const USERS_KEY = 'savoirplus-local-users';
const SESSION_KEY = 'savoirplus-local-session';

export function isBackendConfigured(): boolean {
  const raw = (import.meta.env.VITE_API_URL as string | undefined)?.trim();
  if (!raw || raw === '/vitrine.json' || raw.toLowerCase().endsWith('.json')) return false;
  return true;
}

export function backendUrl(path: string): string {
  const base = ((import.meta.env.VITE_API_URL as string | undefined) || '').replace(/\/$/, '');
  if (!base) return path;
  if (base.endsWith('/api') && path.startsWith('/api')) return `${base}${path.slice(4)}`;
  return `${base}${path}`;
}

function ensureDemoAccounts(accounts: LocalAccount[]): LocalAccount[] {
  const now = new Date().toISOString();
  const demos: LocalAccount[] = [
    {
      id: 'usr-demo-eleve', nom: 'Démonstration', prenom: 'Élève',
      courriel: 'eleve@savoir.demo', motDePasse: 'Eleve2026!', role: 'eleve',
      actif: true, classeId: 'cls-tle', dateInscription: now,
    },
    {
      id: 'usr-demo-admin', nom: 'Démonstration', prenom: 'Administrateur',
      courriel: 'admin@savoir.demo', motDePasse: 'Admin2026!', role: 'admin',
      actif: true, classeId: 'cls-tle', dateInscription: now,
    },
  ];

  const result = [...accounts];
  for (const demo of demos) {
    if (!result.some((account) => account.courriel.toLowerCase() === demo.courriel)) {
      result.push(demo);
    }
  }
  return result;
}

export function getLocalAccounts(): LocalAccount[] {
  let accounts: LocalAccount[] = [];
  try {
    accounts = JSON.parse(localStorage.getItem(USERS_KEY) || '[]') as LocalAccount[];
  } catch {
    accounts = [];
  }
  const withDemos = ensureDemoAccounts(accounts);
  localStorage.setItem(USERS_KEY, JSON.stringify(withDemos));
  return withDemos;
}

export function getPublicUser(account: LocalAccount): UserPublic {
  const classe = classesEducatives.find((item) => item.id === account.classeId) || classesEducatives[0];
  const cycle = cyclesEducatifs.find((item) => item.id === classe.cycleId) || cyclesEducatifs[0];
  const systeme = systemesEducatifs.find((item) => item.id === cycle.systemeId) || systemesEducatifs[0];
  return {
    id: account.id,
    nom: account.nom,
    prenom: account.prenom,
    courriel: account.courriel,
    role: account.role,
    actif: account.actif,
    classeId: classe.id,
    classeNom: classe.nom,
    cycleId: cycle.id,
    cycleNom: cycle.nom,
    systemeId: systeme.id,
    systemeNom: systeme.nom,
    dateInscription: account.dateInscription,
  };
}

export function localLogin(courriel: string, motDePasse: string): { token: string; user: UserPublic } {
  const cleanEmail = courriel.trim().toLowerCase();
  const account = getLocalAccounts().find((item) => item.courriel.toLowerCase() === cleanEmail);
  if (!account || account.motDePasse !== motDePasse) {
    throw new Error('Identifiants incorrects. Vérifiez votre courriel et votre mot de passe.');
  }
  if (!account.actif) throw new Error('Ce compte est désactivé.');
  const token = `local-demo-${account.id}`;
  localStorage.setItem(SESSION_KEY, JSON.stringify({ token, user: getPublicUser(account) }));
  return { token, user: getPublicUser(account) };
}

export function localRegister(input: {
  prenom: string;
  nom: string;
  courriel: string;
  motDePasse: string;
  classeId: string;
}): { token: string; user: UserPublic } {
  const cleanEmail = input.courriel.trim().toLowerCase();
  if (!input.prenom.trim() || !input.nom.trim()) throw new Error('Le nom et le prénom sont obligatoires.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error('Adresse électronique invalide.');
  if (input.motDePasse.length < 8) throw new Error('Le mot de passe doit contenir au moins 8 caractères.');

  const classe = classesEducatives.find((item) => item.id === input.classeId);
  if (!classe) throw new Error('La classe sélectionnée est introuvable.');

  const accounts = getLocalAccounts();
  if (accounts.some((account) => account.courriel.toLowerCase() === cleanEmail)) {
    throw new Error('Un compte existe déjà avec cette adresse électronique.');
  }

  const account: LocalAccount = {
    id: `usr-local-${crypto.randomUUID().slice(0, 8)}`,
    nom: input.nom.trim(), prenom: input.prenom.trim(), courriel: cleanEmail,
    motDePasse: input.motDePasse, role: 'eleve', actif: true,
    classeId: classe.id, dateInscription: new Date().toISOString(),
  };
  accounts.push(account);
  localStorage.setItem(USERS_KEY, JSON.stringify(accounts));

  const token = `local-demo-${account.id}`;
  const user = getPublicUser(account);
  localStorage.setItem(SESSION_KEY, JSON.stringify({ token, user }));
  return { token, user };
}

export function updateLocalAccount(user: UserPublic, updates: { prenom?: string; nom?: string; classeId?: string; motDePasse?: string }): UserPublic {
  const accounts = getLocalAccounts();
  const account = accounts.find((item) => item.id === user.id);
  if (!account) return user;
  if (updates.prenom?.trim()) account.prenom = updates.prenom.trim();
  if (updates.nom?.trim()) account.nom = updates.nom.trim();
  if (updates.classeId && classesEducatives.some((classe) => classe.id === updates.classeId)) account.classeId = updates.classeId;
  if (updates.motDePasse) account.motDePasse = updates.motDePasse;
  localStorage.setItem(USERS_KEY, JSON.stringify(accounts));
  const next = getPublicUser(account);
  localStorage.setItem(SESSION_KEY, JSON.stringify({ token: `local-demo-${account.id}`, user: next }));
  return next;
}
