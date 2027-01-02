// Écran 25 des maquettes : Détails d'un utilisateur
import { ArrowLeft, Ban, CalendarDays, Clock, MessageSquare, RotateCcw, Video } from 'lucide-react';
import { useCallback, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BadgeStatutPaiement } from '@/src/modules/abonnements/composants/BadgesStatut';
import { formaterDate, formaterDateHeure, formaterFcfa, LIBELLES_OPERATEUR } from '@/src/modules/abonnements/utils';
import { Indicateur } from '@/src/modules/pilotage/composants/elements';
import { duree, initiales, nombre } from '@/src/modules/pilotage/utils';
import LignesHistorique from '@/src/modules/recherche-liste/composants/LignesHistorique';
import EtatsDonnees from '@/src/socle/composants/EtatsDonnees';
import { useDonnees } from '@/src/socle/hooks/useDonnees';
import { useSession } from '@/src/socle/session/session';
import {
  desactiverUtilisateur, getCommentaires, getHistorique, getPaiements, getResumeUtilisateur, getUtilisateur,
  reactiverUtilisateur,
} from '../api';

const ONGLETS = [['historique', 'Historique'], ['paiements', 'Paiements'], ['commentaires', 'Commentaires']] as const;
const STATUTS = { PUBLIE: 'Publié', EN_ATTENTE: 'En attente', MASQUE: 'Masqué' };

export default function PageDetailsUtilisateur() {
  const id = Number(useParams().utilisateurId);
  const moi = useSession()?.utilisateur.id;
  const charger = useCallback(async () => {
    const [utilisateur, resume, historique, paiements, commentaires] = await Promise.all([
      getUtilisateur(id), getResumeUtilisateur(id), getHistorique(id), getPaiements(id), getCommentaires(id),
    ]);
    return { utilisateur, resume, historique, paiements, commentaires };
  }, [id]);
  const { donnees, erreur, chargement, recharger } = useDonnees(charger);
  const [onglet, setOnglet] = useState<(typeof ONGLETS)[number][0]>('historique');
  const [probleme, setProbleme] = useState<string | null>(null);

  const basculer = async () => {
    if (!donnees) return;
    const { actif, prenom, nom } = donnees.utilisateur;
    if (actif && !window.confirm(`Suspendre le compte de ${prenom} ${nom} ? Cette personne ne pourra plus se connecter.`)) return;
    try {
      await (actif ? desactiverUtilisateur(id) : reactiverUtilisateur(id));
      setProbleme(null);
      recharger();
    } catch (e) {
      setProbleme(e instanceof Error ? e.message : 'Modification impossible.');
    }
  };

  return (
    <div className="col gap-4">
      <div><Link className="btn btn-ghost btn-sm" to="/admin/utilisateurs"><ArrowLeft size={16} aria-hidden="true" /> Utilisateurs</Link></div>
      <EtatsDonnees chargement={chargement && !donnees} erreur={erreur} onReessayer={recharger}>
        {donnees && (() => {
          const { utilisateur: u, resume: r, historique, paiements, commentaires } = donnees;
          const infos: [string, ReactNode][] = [
            ['Rôle', u.role === 'ADMIN' ? 'Administrateur' : 'Élève'],
            ['Système', r.systeme],
            ['Classe', r.classe],
            ['Établissement', u.etablissement],
            ['Ville', u.ville],
            ['Abonnement', r.abonnement && `${r.abonnement}, jusqu'au ${formaterDate(r.finAbonnement!)}`],
            ['Dernière connexion', u.derniereConnexion && formaterDateHeure(u.derniereConnexion)],
            ['Langue et thème', `${u.langue === 'ANGLAIS' ? 'Anglais' : 'Français'} · ${u.theme === 'SOMBRE' ? 'Sombre' : 'Clair'}`],
          ];
          return (
            <>
              <section className="card card-body flex gap-4 wrap" style={{ alignItems: 'center' }}>
                <span className="avatar avatar-lg" aria-hidden="true">{initiales(`${u.prenom} ${u.nom}`)}</span>
                <div style={{ flex: '1 1 200px', minWidth: 0, overflowWrap: 'anywhere' }}>
                  <div className="flex gap-2 wrap" style={{ alignItems: 'center' }}>
                    <h1 style={{ fontSize: 24 }}>{u.prenom} {u.nom}</h1>
                    <span className={`badge badge-dot ${u.actif ? 'badge-success' : 'badge-danger'}`}>{u.actif ? 'Actif' : 'Suspendu'}</span>
                  </div>
                  <p className="small muted">{[u.courriel, u.telephone].filter(Boolean).join(' · ')}</p>
                </div>
                {u.id !== moi && (
                  <button type="button" className={`btn ${u.actif ? 'btn-danger' : 'btn-primary'}`} onClick={basculer}>
                    {u.actif ? <Ban size={18} aria-hidden="true" /> : <RotateCcw size={18} aria-hidden="true" />}
                    {u.actif ? 'Suspendre' : 'Réactiver'}
                  </button>
                )}
              </section>
              {probleme && <div className="alert alert-danger" role="alert">{probleme}</div>}

              <div className="grid grid-4 kpis">
                <Indicateur icone={Video} teinte="blue" valeur={nombre(r.leconsVues)} libelle="Leçons regardées" />
                <Indicateur icone={Clock} teinte="green" valeur={duree(r.tempsVisionne)} libelle="Visionnage" />
                <Indicateur icone={MessageSquare} teinte="violet" valeur={nombre(r.commentaires)} libelle="Commentaires" />
                <Indicateur icone={CalendarDays} teinte="amber" valeur={u.dateInscription ? formaterDate(u.dateInscription) : '—'} libelle="Inscription" />
              </div>

              <div className="grid grid-2" style={{ alignItems: 'start' }}>
                <section className="card">
                  <div className="tabs" role="tablist">
                    {ONGLETS.map(([cle, titre]) => (
                      <button key={cle} type="button" role="tab" aria-selected={onglet === cle} className={`tab${onglet === cle ? ' active' : ''}`} onClick={() => setOnglet(cle)}>
                        {titre}
                      </button>
                    ))}
                  </div>
                  {donnees[onglet].length === 0 && <p className="card-body small muted">Rien à afficher.</p>}
                  {onglet === 'historique' && <LignesHistorique lecons={historique} />}
                  {onglet === 'paiements' && paiements.map((p) => (
                    <div className="card-body flex gap-3 wrap" key={p.id} style={{ alignItems: 'center' }}>
                      <div className="grow">
                        <strong>{p.formule} · {formaterFcfa(p.montant)}</strong>
                        <div className="xsmall muted">{LIBELLES_OPERATEUR[p.operateur]} · {p.reference} · {formaterDateHeure(p.date)}</div>
                      </div>
                      <BadgeStatutPaiement statut={p.statut} />
                    </div>
                  ))}
                  {onglet === 'commentaires' && commentaires.map((c) => (
                    <div className="card-body col gap-1" key={c.id}>
                      <p style={{ overflowWrap: 'anywhere' }}>{c.texte}</p>
                      <span className="xsmall muted">{c.lecon} · {formaterDateHeure(c.date)} · {STATUTS[c.statut]}</span>
                    </div>
                  ))}
                </section>
                <section className="card">
                  <div className="card-header"><h3>Informations du compte</h3></div>
                  <div className="card-body col gap-3">
                    {infos.map(([titre, valeur]) => (
                      <div className="flex gap-3 small" key={titre} style={{ justifyContent: 'space-between' }}>
                        <span className="muted">{titre}</span><strong style={{ textAlign: 'right' }}>{valeur || '—'}</strong>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </>
          );
        })()}
      </EtatsDonnees>
    </div>
  );
}
