// Écran 35 des maquettes : Modération des commentaires
import { Check, EyeOff, Flag, MessageSquare, ShieldCheck, Trash2, User } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import EtatsDonnees from '@/src/socle/composants/EtatsDonnees';
import { useDonnees } from '@/src/socle/hooks/useDonnees';
import { deciderCommentaire, enregistrerRegles, lireRegles, listerCommentaires, supprimerCommentaire } from '../api';
import { Indicateur } from '../composants/elements';
import '../composants/pilotage.css';
import type { CommentaireModere, Onglet, Regles } from '../types';
import { ilYA, initiales, nombre } from '../utils';

const MOTIFS: Record<NonNullable<CommentaireModere['motif']>, string> = {
  SPAM: 'Spam',
  PROPOS_DEPLACES: 'Propos déplacés',
  LIEN_EXTERNE: 'Lien externe',
  ERREUR_SIGNALEE: 'Erreur signalée',
};

const VIDES: Record<Onglet, string> = {
  SIGNALES: 'Aucun commentaire à traiter.',
  MASQUES: 'Aucun commentaire masqué.',
  TRAITES: 'Aucun signalement traité.',
};

const messageDe = (e: unknown) => (e instanceof Error ? e.message : 'Une erreur est survenue. Réessaie.');

export default function PageModeration() {
  const [onglet, setOnglet] = useState<Onglet>('SIGNALES');
  const charger = useCallback(() => listerCommentaires(onglet), [onglet]);
  const { donnees, erreur, chargement, recharger } = useDonnees(charger);
  const [probleme, setProbleme] = useState<string | null>(null);
  const [enCours, setEnCours] = useState<number | null>(null);
  const resume = donnees?.resume;

  async function agir(id: number, action: () => Promise<void>) {
    setEnCours(id);
    setProbleme(null);
    try {
      await action();
      recharger();
    } catch (e) {
      setProbleme(messageDe(e));
    } finally {
      setEnCours(null);
    }
  }

  const supprimer = (c: CommentaireModere) => {
    if (window.confirm(`Supprimer définitivement le commentaire de ${c.auteur} ?`)) agir(c.id, () => supprimerCommentaire(c.id));
  };

  const onglets: [Onglet, string, number | undefined][] = [
    ['SIGNALES', 'À traiter', resume?.aTraiter],
    ['MASQUES', 'Masqués', resume?.masques],
    ['TRAITES', 'Traités', resume?.traites],
  ];

  return (
    <div className="pil col gap-4">
      <div className="page-header">
        <div>
          <h1>Modération des commentaires</h1>
          <p className="desc">Les commentaires signalés par les élèves ou en attente de validation.</p>
        </div>
      </div>

      <div className="grid grid-4 kpis">
        <Indicateur icone={Flag} teinte="red" valeur={resume ? nombre(resume.aTraiter) : '—'} libelle="À traiter" />
        <Indicateur icone={EyeOff} teinte="amber" valeur={resume ? nombre(resume.masques) : '—'} libelle="Masqués" />
        <Indicateur icone={MessageSquare} teinte="blue" valeur={resume ? nombre(resume.publies) : '—'} libelle="Commentaires publiés" />
        <Indicateur icone={ShieldCheck} teinte="green" valeur={resume ? nombre(resume.traites) : '—'} libelle="Signalements traités" />
      </div>

      <div className="pil-deux">
        <div className="col gap-3">
          <div className="tabs" role="tablist">
            {onglets.map(([cle, titre, total]) => (
              <button
                key={cle}
                type="button"
                role="tab"
                aria-selected={onglet === cle}
                className={`tab${onglet === cle ? ' active' : ''}`}
                onClick={() => setOnglet(cle)}
              >
                {titre}{total !== undefined && ` (${total})`}
              </button>
            ))}
          </div>
          {probleme && <div className="alert alert-danger" role="alert">{probleme}</div>}
          <EtatsDonnees
            chargement={chargement}
            erreur={erreur}
            vide={donnees?.commentaires.length === 0}
            titreVide="Rien ici"
            messageVide={VIDES[onglet]}
            onReessayer={recharger}
          >
            {donnees?.commentaires.map((c) => (
              <article className="card card-body col gap-3" key={c.id}>
                <div className="flex gap-3 wrap" style={{ alignItems: 'center' }}>
                  <span className="avatar avatar-sm" aria-hidden="true">{initiales(c.auteur)}</span>
                  <div className="grow">
                    <strong>{c.auteur}</strong>
                    <div className="xsmall muted">{c.matiere} · {c.lecon} · {ilYA(c.date)}</div>
                  </div>
                  {c.motif && <span className="badge badge-warning"><Flag size={12} aria-hidden="true" /> {MOTIFS[c.motif]}</span>}
                  {c.statut === 'EN_ATTENTE' && <span className="badge badge-info">En attente de validation</span>}
                  {c.statut === 'MASQUE' && <span className="badge badge-neutral">Masqué</span>}
                  {c.signalements > 0 && (
                    <span className="xsmall muted">{c.signalements} signalement{c.signalements > 1 ? 's' : ''}</span>
                  )}
                </div>
                <p className="pil-citation">{c.texte}</p>
                <div className="flex gap-2 wrap">
                  {(onglet !== 'TRAITES' || c.statut !== 'PUBLIE') && (
                    <button type="button" className="btn btn-secondary btn-sm" disabled={enCours === c.id} onClick={() => agir(c.id, () => deciderCommentaire(c.id, 'GARDER'))}>
                      <Check size={16} aria-hidden="true" /> {c.statut === 'PUBLIE' ? 'Garder' : 'Publier'}
                    </button>
                  )}
                  {(onglet === 'SIGNALES' || c.statut !== 'MASQUE') && (
                    <button type="button" className="btn btn-soft btn-sm" disabled={enCours === c.id} onClick={() => agir(c.id, () => deciderCommentaire(c.id, 'MASQUER'))}>
                      <EyeOff size={16} aria-hidden="true" /> {c.statut === 'MASQUE' ? 'Laisser masqué' : 'Masquer'}
                    </button>
                  )}
                  <button type="button" className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} disabled={enCours === c.id} onClick={() => supprimer(c)}>
                    <Trash2 size={16} aria-hidden="true" /> Supprimer
                  </button>
                  <Link className="btn btn-ghost btn-sm" style={{ marginLeft: 'auto' }} to={`/admin/utilisateurs/${c.auteurId}`}>
                    <User size={16} aria-hidden="true" /> Voir l'auteur
                  </Link>
                </div>
              </article>
            ))}
          </EtatsDonnees>
        </div>
        <ReglesModeration />
      </div>
    </div>
  );
}

function ReglesModeration() {
  const [regles, setRegles] = useState<Regles | null>(null);
  const [message, setMessage] = useState<{ texte: string; erreur: boolean } | null>(null);

  useEffect(() => {
    lireRegles().then(setRegles).catch((e) => setMessage({ texte: messageDe(e), erreur: true }));
  }, []);

  async function enregistrer() {
    if (!regles) return;
    try {
      setRegles(await enregistrerRegles(regles));
      setMessage({ texte: 'Règles enregistrées.', erreur: false });
    } catch (e) {
      setMessage({ texte: messageDe(e), erreur: true });
    }
  }

  const bascules: [keyof Omit<Regles, 'seuilSignalements'>, string][] = [
    ['bloquerLiensExternes', 'Bloquer les liens externes'],
    ['filtrerNumeros', 'Filtrer les numéros de téléphone'],
    ['validerAvantPublication', 'Valider les commentaires avant publication'],
  ];

  return (
    <form className="card card-body col gap-4" onSubmit={(e) => { e.preventDefault(); enregistrer(); }}>
      <h3 style={{ fontSize: 16 }}>Règles de modération</h3>
      {regles && (
        <>
          <label className="pil-regle">
            <span>Masquer automatiquement après ce nombre de signalements</span>
            <input
              className="input"
              style={{ width: 76 }}
              type="number"
              min={1}
              max={100}
              required
              value={regles.seuilSignalements || ''}
              onChange={(e) => setRegles({ ...regles, seuilSignalements: Number(e.target.value) })}
            />
          </label>
          {bascules.map(([cle, titre]) => (
            <div className="pil-regle" key={cle}>
              <span id={`regle-${cle}`}>{titre}</span>
              <label className="switch">
                <input type="checkbox" aria-labelledby={`regle-${cle}`} checked={regles[cle]} onChange={(e) => setRegles({ ...regles, [cle]: e.target.checked })} />
                <span />
              </label>
            </div>
          ))}
          <button type="submit" className="btn btn-soft">Enregistrer</button>
        </>
      )}
      {message && <div className={`alert alert-${message.erreur ? 'danger' : 'success'}`} role="status">{message.texte}</div>}
    </form>
  );
}
