// Écran 25 des maquettes : Détails d'un utilisateur
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getUtilisateur,
  desactiverUtilisateur,
  reactiverUtilisateur,
} from '../api';
import type { Profil } from '../types';

export default function PageDetailsUtilisateur() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [utilisateur, setUtilisateur] = useState<Profil | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [onglet, setOnglet] = useState<'infos' | 'historique' | 'paiements' | 'commentaires'>('infos');

  const charger = () => {
    if (!id) return;
    setChargement(true);
    getUtilisateur(Number(id))
      .then((u) => {
        setUtilisateur(u);
        setErreur(null);
      })
      .catch(() => setErreur('Utilisateur introuvable.'))
      .finally(() => setChargement(false));
  };

  useEffect(charger, [id]);

  const basculerActif = async () => {
    if (!utilisateur) return;
    try {
      if (utilisateur.actif) await desactiverUtilisateur(utilisateur.id);
      else await reactiverUtilisateur(utilisateur.id);
      charger();
    } catch {
      setErreur('Erreur lors de la mise à jour.');
    }
  };

  if (chargement) return <p>Chargement...</p>;
  if (erreur) return <p className="badge">{erreur}</p>;
  if (!utilisateur) return <p>Utilisateur introuvable.</p>;

  return (
    <div>
      <button className="btn btn-secondary" onClick={() => navigate('/admin/utilisateurs')}>
        ← Retour
      </button>

      <h1>
        {utilisateur.prenom} {utilisateur.nom}
      </h1>

      <div className="card">
        <p>Courriel : {utilisateur.courriel}</p>
        <p>Téléphone : {utilisateur.telephone ?? '—'}</p>
        <p>Rôle : {utilisateur.role}</p>
        <p>Actif : {utilisateur.actif ? 'Oui' : 'Non'}</p>
        <p>Classe : {utilisateur.classeId ?? '—'}</p>
        <button className="btn btn-primary" onClick={basculerActif}>
          {utilisateur.actif ? 'Suspendre' : 'Réactiver'}
        </button>
      </div>

      <div className="btn-group">
        {(['infos', 'historique', 'paiements', 'commentaires'] as const).map((o) => (
          <button
            key={o}
            className={`btn ${onglet === o ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setOnglet(o)}
          >
            {o === 'infos' && 'Informations'}
            {o === 'historique' && 'Historique'}
            {o === 'paiements' && 'Paiements'}
            {o === 'commentaires' && 'Commentaires'}
          </button>
        ))}
      </div>

      {onglet === 'infos' && (
        <div className="card">
          <p>Établissement : {utilisateur.etablissement ?? '—'}</p>
          <p>Ville : {utilisateur.ville ?? '—'}</p>
          <p>Date de naissance : {utilisateur.dateDeNaissance ?? '—'}</p>
          <p>Langue : {utilisateur.langue}</p>
          <p>Thème : {utilisateur.theme}</p>
        </div>
      )}

      {onglet === 'historique' && (
        <div className="card">
          <p>Historique des leçons (dépend de Mvesso-André).</p>
        </div>
      )}

      {onglet === 'paiements' && (
        <div className="card">
          <p>Paiements de l'élève (dépend de Kouam).</p>
        </div>
      )}

      {onglet === 'commentaires' && (
        <div className="card">
          <p>Commentaires de l'utilisateur (dépend de Mvesso-André).</p>
        </div>
      )}
    </div>
  );
}