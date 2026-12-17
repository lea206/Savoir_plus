// Tous les appels vers le serveur Spring Boot passent par ce fichier.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export async function appeler(chemin, options = {}) {
  const jeton = localStorage.getItem('jeton');
  const reponse = await fetch(`${API_URL}${chemin}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(jeton ? { Authorization: `Bearer ${jeton}` } : {}),
      ...options.headers,
    },
  });
  if (!reponse.ok) throw new Error(`Erreur ${reponse.status}`);
  return reponse.status === 204 ? null : reponse.json();
}
