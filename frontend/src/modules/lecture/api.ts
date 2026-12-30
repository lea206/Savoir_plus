// Module lecture (Mvesso-André) : appels à l'API.
// Note : utilise VITE_API_URL et le jeton JWT localStorage tant que le client commun
// src/socle/api/client.ts (Kenne) n'est pas encore implémenté.
import type {
  Commentaire,
  LeconDetails,
  Progression,
  ReponseJAime,
} from './types';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:8080';

function construireEntetes(inclureJson = false): HeadersInit {
  const entetes: Record<string, string> = {};
  if (inclureJson) {
    entetes['Content-Type'] = 'application/json';
  }
  const jeton = localStorage.getItem('jeton_jwt') || localStorage.getItem('token');
  if (jeton) {
    entetes['Authorization'] = `Bearer ${jeton}`;
  }
  const utilisateurId = localStorage.getItem('utilisateur_id');
  if (utilisateurId) {
    entetes['X-Utilisateur-Id'] = utilisateurId;
  }
  return entetes;
}

async function executerRequete<T>(chemin: string, options: RequestInit = {}): Promise<T> {
  const reponse = await fetch(`${API_BASE}${chemin}`, options);
  if (!reponse.ok) {
    let message = `Erreur serveur (${reponse.status})`;
    try {
      const corps = await reponse.json();
      if (corps?.message) message = corps.message;
    } catch {
      // Corps non JSON ignoré.
    }
    throw new Error(message);
  }
  if (reponse.status === 204) {
    return undefined as T;
  }
  return (await reponse.json()) as T;
}

export function obtenirDetailsLecon(leconId: number): Promise<LeconDetails> {
  return executerRequete<LeconDetails>(`/api/lecons/${leconId}`, {
    headers: construireEntetes(),
  });
}

export function enregistrerProgression(leconId: number, dernierePosition: number): Promise<Progression> {
  return executerRequete<Progression>(`/api/lecons/${leconId}/progression`, {
    method: 'PUT',
    headers: construireEntetes(true),
    body: JSON.stringify({ dernierePosition: Math.max(0, Math.floor(dernierePosition)) }),
  });
}

export function aimerLecon(leconId: number): Promise<ReponseJAime> {
  return executerRequete<ReponseJAime>(`/api/lecons/${leconId}/jaime`, {
    method: 'POST',
    headers: construireEntetes(),
  });
}

export function retirerJAime(leconId: number): Promise<ReponseJAime> {
  return executerRequete<ReponseJAime>(`/api/lecons/${leconId}/jaime`, {
    method: 'DELETE',
    headers: construireEntetes(),
  });
}

export function listerCommentaires(leconId: number): Promise<Commentaire[]> {
  return executerRequete<Commentaire[]>(`/api/lecons/${leconId}/commentaires`, {
    headers: construireEntetes(),
  });
}

export function ajouterCommentaire(leconId: number, texte: string): Promise<Commentaire> {
  return executerRequete<Commentaire>(`/api/lecons/${leconId}/commentaires`, {
    method: 'POST',
    headers: construireEntetes(true),
    body: JSON.stringify({ texte }),
  });
}

export function supprimerCommentaire(leconId: number, commentaireId: number): Promise<void> {
  return executerRequete<void>(`/api/lecons/${leconId}/commentaires/${commentaireId}`, {
    method: 'DELETE',
    headers: construireEntetes(),
  });
}

export function signalerCommentaire(commentaireId: number, motif: string): Promise<{ id: number; statut: string }> {
  return executerRequete<{ id: number; statut: string }>(`/api/commentaires/${commentaireId}/signalement`, {
    method: 'POST',
    headers: construireEntetes(true),
    body: JSON.stringify({ motif }),
  });
}
