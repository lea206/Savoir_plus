// Écran 24 des maquettes : Gestion des utilisateurs
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  listerUtilisateurs,
  desactiverUtilisateur,
  reactiverUtilisateur,
} from '../api';
import type { UtilisateurListe } from '../types';

export default function PageListeUtilisateurs() {
  const navigate = useNavigate();
  const [utilisateurs, setUtilisateurs] = useState<UtilisateurListe[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(0);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  const charger = () => {
    setChargement(true);
    listerUtilisateurs({ page, taille: 10 })
      .then((res) => {
        setUtilisateurs(res.content ?? []);
        setTotal(res.totalElements ?? 0);
        setTotalPages(res.totalPages ?? 1);
        setErreur(null);
      })
      .catch(() => setErreur('Impossible de charger les utilisateurs.'))
      .finally(() => setChargement(false));
  };

  useEffect(charger, [page]);

  const basculerActif = async (u: UtilisateurListe) => {
    try {
      if (u.actif) await desactiverUtilisateur(u.id);
      else await reactiverUtilisateur(u.id);
      charger();
    } catch {
      setErreur('Erreur lors de la mise à jour.');
    }
  };

  if (chargement) return <p>Chargement...</p>;
  if (erreur) return <p className="badge">{erreur}</p>;

  return (
    <div>
      <h1>Gestion des utilisateurs</h1>
      <p>{total} utilisateur(s)</p>

      <table className="table">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Prénom</th>
            <th>Courriel</th>
            <th>Rôle</th>
            <th>Actif</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {utilisateurs.map((u) => (
            <tr key={u.id}>
              <td>{u.nom}</td>
              <td>{u.prenom}</td>
              <td>{u.courriel}</td>
              <td>{u.role}</td>
              <td>{u.actif ? 'Oui' : 'Non'}</td>
              <td>
                <button
                  className="btn btn-secondary"
                  onClick={() => navigate(`/admin/utilisateurs/${u.id}`)}
                >
                  Détails
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => basculerActif(u)}
                >
                  {u.actif ? 'Désactiver' : 'Réactiver'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="btn-group">
        <button
          className="btn btn-secondary"
          disabled={page === 0}
          onClick={() => setPage(page - 1)}
        >
          Précédent
        </button>
        <span>
          Page {page + 1} / {totalPages}
        </span>
        <button
          className="btn btn-secondary"
          disabled={page + 1 >= totalPages}
          onClick={() => setPage(page + 1)}
        >
          Suivant
        </button>
      </div>
    </div>
  );
}