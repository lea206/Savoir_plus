// Écran 24 des maquettes : Gestion des utilisateurs
import { Ban, CircleCheck, CreditCard, Download, Eye, RotateCcw, Search, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formaterDate } from '@/src/modules/abonnements/utils';
import { lireClasses } from '@/src/modules/auth/api';
import type { ClasseInscription } from '@/src/modules/auth/types';
import { Indicateur } from '@/src/modules/pilotage/composants/elements';
import { initiales, nombre } from '@/src/modules/pilotage/utils';
import EtatsDonnees from '@/src/socle/composants/EtatsDonnees';
import { useDonnees } from '@/src/socle/hooks/useDonnees';
import { useSession } from '@/src/socle/session/session';
import { telechargerCsv } from '@/src/socle/utils/csv';
import { desactiverUtilisateur, listerUtilisateurs, reactiverUtilisateur } from '../api';
import type { UtilisateurListe } from '../types';

const TAILLE = 10;

export default function PageListeUtilisateurs() {
  const moi = useSession()?.utilisateur.id;
  const [saisie, setSaisie] = useState('');
  const [filtres, setFiltres] = useState({ q: '', role: '', classe: '', actif: '' });
  const [page, setPage] = useState(0);
  const [classes, setClasses] = useState<ClasseInscription[]>([]);
  const [probleme, setProbleme] = useState<string | null>(null);

  const charger = useCallback(() => listerUtilisateurs({ ...filtres, page, taille: TAILLE }), [filtres, page]);
  const { donnees, erreur, chargement, recharger } = useDonnees(charger);
  const totaux = donnees?.totaux;

  const filtrer = useCallback((changement: Partial<typeof filtres>) => {
    setFiltres((f) => ({ ...f, ...changement }));
    setPage(0);
  }, []);

  useEffect(() => {
    lireClasses().then(setClasses).catch(() => {});
  }, []);

  // La recherche part quand la frappe s'arrête.
  useEffect(() => {
    if (saisie === filtres.q) return;
    const attente = setTimeout(() => filtrer({ q: saisie }), 300);
    return () => clearTimeout(attente);
  }, [saisie, filtres.q, filtrer]);

  const agir = async (action: () => Promise<unknown>) => {
    try {
      await action();
      setProbleme(null);
    } catch (e) {
      setProbleme(e instanceof Error ? e.message : 'Une erreur est survenue. Réessaie.');
    }
  };

  const basculer = (u: UtilisateurListe) => {
    if (u.actif && !window.confirm(`Suspendre le compte de ${u.prenom} ${u.nom} ? Cette personne ne pourra plus se connecter.`)) return;
    agir(async () => {
      await (u.actif ? desactiverUtilisateur(u.id) : reactiverUtilisateur(u.id));
      recharger();
    });
  };

  const exporter = () =>
    agir(async () => {
      const { content } = await listerUtilisateurs({ ...filtres, page: 0, taille: 1000 });
      telechargerCsv('savoirplus-utilisateurs.csv', [
        ['Nom', 'Prénom', 'Courriel', 'Rôle', 'Classe', 'Abonnement', 'Inscription', 'Statut'],
        ...content.map((u) => [
          u.nom, u.prenom, u.courriel, u.role === 'ADMIN' ? 'Administrateur' : 'Élève', u.classe ?? '',
          u.abonnement ?? 'Gratuit', formaterDate(u.dateInscription), u.actif ? 'Actif' : 'Suspendu',
        ]),
      ]);
    });

  const roles = [
    ['', 'Tous', totaux?.comptes],
    ['ELEVE', 'Élèves', totaux?.eleves],
    ['ADMIN', 'Administrateurs', totaux?.admins],
  ] as const;
  const pages = donnees?.totalPages ?? 0;
  const premiere = Math.max(0, Math.min(page - 1, pages - 3));

  return (
    <div className="col gap-4">
      <div className="page-header">
        <div>
          <h1>Utilisateurs</h1>
          <p className="desc">
            {totaux ? `${nombre(totaux.eleves)} élève${totaux.eleves > 1 ? 's' : ''} et ${nombre(totaux.admins)} administrateur${totaux.admins > 1 ? 's' : ''}.` : ' '}
          </p>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-secondary" disabled={!donnees} onClick={exporter}>
            <Download size={18} aria-hidden="true" /> Exporter
          </button>
        </div>
      </div>

      <div className="grid grid-4 kpis">
        <Indicateur icone={Users} teinte="blue" valeur={totaux ? nombre(totaux.comptes) : '—'} libelle="Comptes au total" />
        <Indicateur icone={CircleCheck} teinte="green" valeur={totaux ? nombre(totaux.actifs) : '—'} libelle="Comptes actifs" />
        <Indicateur icone={CreditCard} teinte="violet" valeur={totaux ? nombre(totaux.abonnes) : '—'} libelle="Abonnés" />
        <Indicateur icone={Ban} teinte="red" valeur={totaux ? nombre(totaux.suspendus) : '—'} libelle="Comptes suspendus" />
      </div>
      {probleme && <div className="alert alert-danger" role="alert">{probleme}</div>}

      <section className="card">
        <div className="toolbar">
          <div className="chips">
            {roles.map(([cle, titre, total]) => (
              <button key={cle} type="button" className={`chip${filtres.role === cle ? ' active' : ''}`} aria-pressed={filtres.role === cle} onClick={() => filtrer({ role: cle })}>
                {titre}{total !== undefined && ` (${nombre(total)})`}
              </button>
            ))}
          </div>
        </div>
        <div className="toolbar">
          <div className="input-icon">
            <Search size={18} aria-hidden="true" />
            <input className="input" type="search" placeholder="Rechercher par nom, courriel, classe…" aria-label="Rechercher un utilisateur" value={saisie} onChange={(e) => setSaisie(e.target.value)} />
          </div>
          <select className="select" aria-label="Classe" value={filtres.classe} onChange={(e) => filtrer({ classe: e.target.value })}>
            <option value="">Toutes les classes</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
          </select>
          <select className="select" aria-label="Statut" value={filtres.actif} onChange={(e) => filtrer({ actif: e.target.value })}>
            <option value="">Tous les statuts</option>
            <option value="true">Actif</option>
            <option value="false">Suspendu</option>
          </select>
        </div>

        <EtatsDonnees
          chargement={chargement && !donnees}
          erreur={erreur}
          vide={donnees?.content.length === 0}
          titreVide="Aucun utilisateur"
          messageVide="Aucun compte ne correspond à ces filtres."
          onReessayer={recharger}
        >
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Utilisateur</th><th>Rôle</th><th>Classe</th><th>Abonnement</th><th>Inscription</th><th>Statut</th><th><span className="sr-only">Actions</span></th></tr>
              </thead>
              <tbody>
                {donnees?.content.map((u) => {
                  const nom = `${u.prenom} ${u.nom}`;
                  const admin = u.role === 'ADMIN';
                  return (
                    <tr key={u.id}>
                      <td>
                        <div className="cell-main">
                          <span className="avatar avatar-sm" aria-hidden="true">{initiales(nom)}</span>
                          <div><strong>{nom}</strong><span className="sub">{u.courriel}</span></div>
                        </div>
                      </td>
                      <td><span className={`badge ${admin ? 'badge-premium' : 'badge-neutral'}`}>{admin ? 'Admin' : 'Élève'}</span></td>
                      <td>{u.classe ?? '—'}</td>
                      <td>{u.abonnement ? <span className="badge badge-info">{u.abonnement}</span> : admin ? '—' : <span className="muted">Gratuit</span>}</td>
                      <td>{formaterDate(u.dateInscription)}</td>
                      <td><span className={`badge badge-dot ${u.actif ? 'badge-success' : 'badge-danger'}`}>{u.actif ? 'Actif' : 'Suspendu'}</span></td>
                      <td>
                        <div className="actions">
                          <Link className="btn-icon" to={`/admin/utilisateurs/${u.id}`} aria-label={`Voir ${nom}`} title="Voir la fiche"><Eye size={18} /></Link>
                          {u.id !== moi && (
                            <button type="button" className="btn-icon" aria-label={`${u.actif ? 'Suspendre' : 'Réactiver'} ${nom}`} title={u.actif ? 'Suspendre' : 'Réactiver'} onClick={() => basculer(u)}>
                              {u.actif ? <Ban size={18} /> : <RotateCcw size={18} />}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {donnees && donnees.totalElements > 0 && (
            <div className="pagination">
              <span className="small muted">
                Affichage de {page * TAILLE + 1} à {page * TAILLE + donnees.content.length} sur {nombre(donnees.totalElements)}
              </span>
              {pages > 1 && (
                <div className="pages">
                  <button type="button" aria-label="Page précédente" disabled={page === 0} onClick={() => setPage(page - 1)}>‹</button>
                  {Array.from({ length: Math.min(3, pages) }, (_, n) => premiere + n).map((n) => (
                    <button key={n} type="button" className={n === page ? 'active' : ''} aria-current={n === page ? 'page' : undefined} onClick={() => setPage(n)}>{n + 1}</button>
                  ))}
                  <button type="button" aria-label="Page suivante" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>›</button>
                </div>
              )}
            </div>
          )}
        </EtatsDonnees>
      </section>
    </div>
  );
}
