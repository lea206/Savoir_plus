// Écran 34 : Gestion des abonnements (admin).
// KPI + onglets Abonnements (tableau paginé) / Formules (CRUD) + export CSV.
import {
  AlertCircle,
  CreditCard,
  Eye,
  FileDown,
  FilePlus2,
  Loader2,
  Pencil,
  Power,
  RefreshCw,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ErreurApi } from '@/src/socle/api/client';
import {
  basculerFormule,
  declencherExpiration,
  listerAbonnementsAdmin,
  listerToutesFormules,
  statistiquesAdmin,
} from '../api';
import { BadgeStatutAbonnement } from '../composants/BadgesStatut';
import ModaleFormule from '../composants/ModaleFormule';
import ModalePaiements from '../composants/ModalePaiements';
import type {
  AbonnementDto,
  FormuleDto,
  Page,
  StatutAbonnement,
  StatistiquesAdminDto,
} from '../types';
import { formaterDate, formaterFcfa } from '../utils';

const PAR_PAGE = 10;

type Onglet = 'abonnements' | 'formules';

export default function PageGestionAbonnements() {
  const [onglet, setOnglet] = useState<Onglet>('abonnements');

  // KPI
  const [stats, setStats] = useState<StatistiquesAdminDto | null>(null);
  const [erreurStats, setErreurStats] = useState<string | null>(null);

  // Formules (pour le filtre + l'onglet Formules)
  const [formules, setFormules] = useState<FormuleDto[]>([]);

  // Abonnements paginés
  const [pageAbos, setPageAbos] = useState<Page<AbonnementDto> | null>(null);
  const [chargementAbos, setChargementAbos] = useState(true);
  const [erreurAbos, setErreurAbos] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [filtreStatut, setFiltreStatut] = useState<StatutAbonnement | ''>('');
  const [filtreFormule, setFiltreFormule] = useState<number | ''>('');
  const [filtreUtilisateur, setFiltreUtilisateur] = useState<string>('');

  // Modales
  const [formuleEditee, setFormuleEditee] = useState<FormuleDto | null | undefined>(undefined);
  // undefined = fermée | null = création | FormuleDto = modification
  const [abonnementPaiements, setAbonnementPaiements] = useState<AbonnementDto | null>(null);

  // Notifications + actions
  const [message, setMessage] = useState<string | null>(null);
  const [expirationEnCours, setExpirationEnCours] = useState(false);

  // ---------- Chargements ----------

  const chargerStats = useCallback(async () => {
    setErreurStats(null);
    try {
      const s = await statistiquesAdmin();
      setStats(s);
    } catch (e) {
      setErreurStats(e instanceof ErreurApi ? e.message : 'Impossible de charger les statistiques.');
    }
  }, []);

  const chargerFormules = useCallback(async () => {
    try {
      setFormules(await listerToutesFormules());
    } catch {
      // silencieux : impact limité sur les filtres
    }
  }, []);

  const chargerAbos = useCallback(async () => {
    setChargementAbos(true);
    setErreurAbos(null);
    try {
      const utilisateurId = filtreUtilisateur ? Number(filtreUtilisateur) : undefined;
      const resultat = await listerAbonnementsAdmin({
        statut: filtreStatut || undefined,
        formuleId: filtreFormule === '' ? undefined : filtreFormule,
        utilisateurId: utilisateurId && Number.isFinite(utilisateurId) ? utilisateurId : undefined,
        page,
        size: PAR_PAGE,
      });
      setPageAbos(resultat);
    } catch (e) {
      setErreurAbos(e instanceof ErreurApi ? e.message : 'Impossible de charger les abonnements.');
    } finally {
      setChargementAbos(false);
    }
  }, [filtreStatut, filtreFormule, filtreUtilisateur, page]);

  useEffect(() => {
    chargerStats();
    chargerFormules();
  }, [chargerStats, chargerFormules]);

  useEffect(() => {
    chargerAbos();
  }, [chargerAbos]);

  // Reset page quand les filtres changent
  useEffect(() => {
    setPage(0);
  }, [filtreStatut, filtreFormule, filtreUtilisateur]);

  async function lancerExpiration() {
    if (!window.confirm("Déclencher l'expiration des abonnements échus ?")) return;
    setExpirationEnCours(true);
    setMessage(null);
    try {
      const n = await declencherExpiration();
      setMessage(`${n} abonnement(s) passé(s) en EXPIRE.`);
      await Promise.all([chargerStats(), chargerAbos()]);
    } catch (e) {
      setMessage(e instanceof ErreurApi ? e.message : 'Erreur lors de l’expiration.');
    } finally {
      setExpirationEnCours(false);
    }
  }

  async function toggleFormule(f: FormuleDto) {
    try {
      await basculerFormule(f.id, !f.active);
      await chargerFormules();
      setMessage(`Formule « ${f.nom} » ${f.active ? 'désactivée' : 'activée'}.`);
    } catch (e) {
      setMessage(e instanceof ErreurApi ? e.message : 'Erreur.');
    }
  }

  const formulesActives = useMemo(() => formules.filter((f) => f.active), [formules]);

  // ---------- Rendu ----------

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <header className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl">Gestion des abonnements</h1>
          <p className="mt-1 text-sm text-slate-600 md:text-base">
            Vue d'ensemble des abonnements, paiements et formules.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => pageAbos && exporterCsv(pageAbos.content)}
            disabled={!pageAbos || pageAbos.content.length === 0}
            className="btn btn-block md:w-auto"
            title="Exporter les abonnements de la page courante au format CSV"
          >
            <FileDown size={14} /> Exporter CSV
          </button>
          <button
            type="button"
            onClick={lancerExpiration}
            disabled={expirationEnCours}
            className="btn btn-block md:w-auto"
          >
            {expirationEnCours ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <RefreshCw size={14} />
            )}
            Expirer les échus
          </button>
        </div>
      </header>

      {message && (
        <div className="alert mb-4 flex items-start gap-2 bg-blue-50 text-blue-900" role="status">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* ===== KPI ===== */}
      {erreurStats ? (
        <div className="alert alert-danger mb-6">{erreurStats}</div>
      ) : (
        <section className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          <CarteKpi
            icone={<CreditCard size={18} />}
            libelle="Abonnements"
            valeur={stats?.nbAbonnements ?? '…'}
            detail={
              stats
                ? `${stats.nbActifs} actifs · ${stats.nbEnAttente} en attente · ${stats.nbResilies} résiliés · ${stats.nbExpires} expirés`
                : ''
            }
          />
          <CarteKpi
            icone={<Users size={18} />}
            libelle="Actifs"
            valeur={stats?.nbActifs ?? '…'}
            detail={
              stats
                ? `${stats.nbAbonnements > 0 ? Math.round((stats.nbActifs / stats.nbAbonnements) * 100) : 0}% du total`
                : ''
            }
          />
          <CarteKpi
            icone={<CreditCard size={18} />}
            libelle="Paiements"
            valeur={stats?.nbPaiements ?? '…'}
            detail={
              stats
                ? `${stats.nbPaiementsReussis} réussis · ${stats.nbPaiementsEchoues} échoués`
                : ''
            }
          />
          <CarteKpi
            icone={<TrendingUp size={18} />}
            libelle="Revenus"
            valeur={stats ? formaterFcfa(stats.revenusTotal) : '…'}
            detail="Paiements réussis"
          />
        </section>
      )}

      {/* ===== Onglets ===== */}
      <div className="mb-4 flex gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setOnglet('abonnements')}
          className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium transition ${
            onglet === 'abonnements'
              ? 'border-blue-600 text-blue-700'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          Abonnements
        </button>
        <button
          type="button"
          onClick={() => setOnglet('formules')}
          className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium transition ${
            onglet === 'formules'
              ? 'border-blue-600 text-blue-700'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          Formules ({formules.length})
        </button>
      </div>

      {/* ===== Onglet Abonnements ===== */}
      {onglet === 'abonnements' && (
        <section>
          {/* Filtres */}
          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="field mb-0">
              <label className="label" htmlFor="filtre-statut">Statut</label>
              <select
                id="filtre-statut"
                className="input"
                value={filtreStatut}
                onChange={(e) => setFiltreStatut(e.target.value as StatutAbonnement | '')}
              >
                <option value="">Tous</option>
                <option value="ACTIF">Actif</option>
                <option value="EN_ATTENTE">En attente</option>
                <option value="RESILIE">Résilié</option>
                <option value="EXPIRE">Expiré</option>
              </select>
            </div>

            <div className="field mb-0">
              <label className="label" htmlFor="filtre-formule">Formule</label>
              <select
                id="filtre-formule"
                className="input"
                value={filtreFormule}
                onChange={(e) =>
                  setFiltreFormule(e.target.value === '' ? '' : Number(e.target.value))
                }
              >
                <option value="">Toutes</option>
                {formules.map((f) => (
                  <option key={f.id} value={f.id}>{f.nom}</option>
                ))}
              </select>
            </div>

            <div className="field mb-0">
              <label className="label" htmlFor="filtre-utilisateur">ID utilisateur</label>
              <input
                id="filtre-utilisateur"
                className="input"
                type="number"
                inputMode="numeric"
                placeholder="ex: 3"
                value={filtreUtilisateur}
                onChange={(e) => setFiltreUtilisateur(e.target.value)}
              />
            </div>

            <div className="field mb-0 flex items-end">
              <button
                type="button"
                onClick={() => {
                  setFiltreStatut('');
                  setFiltreFormule('');
                  setFiltreUtilisateur('');
                }}
                className="btn btn-block"
              >
                Réinitialiser
              </button>
            </div>
          </div>

          {erreurAbos && <div className="alert alert-danger mb-4">{erreurAbos}</div>}

          {chargementAbos && !pageAbos && (
            <div className="flex items-center justify-center p-12 text-slate-500">
              <Loader2 size={20} className="mr-2 animate-spin" /> Chargement…
            </div>
          )}

          {pageAbos && pageAbos.content.length === 0 && (
            <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600">
              Aucun abonnement ne correspond aux filtres.
            </p>
          )}

          {pageAbos && pageAbos.content.length > 0 && (
            <>
              {/* Desktop : tableau */}
              <div className="hidden overflow-x-auto rounded-lg border border-slate-200 md:block">
                <table className="table w-full">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Utilisateur</th>
                      <th>Formule</th>
                      <th>Période</th>
                      <th>Montant</th>
                      <th>Statut</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageAbos.content.map((a) => (
                      <tr key={a.id}>
                        <td className="font-mono text-xs">{a.id}</td>
                        <td>
                          <div className="text-sm font-medium">
                            {a.utilisateurNom && a.utilisateurPrenom
                              ? `${a.utilisateurPrenom} ${a.utilisateurNom}`
                              : `Utilisateur #${a.utilisateurId}`}
                          </div>
                          <div className="text-xs text-slate-500">ID {a.utilisateurId}</div>
                        </td>
                        <td className="text-sm">{a.formuleNom}</td>
                        <td className="text-xs">
                          {formaterDate(a.dateDebut)} → {formaterDate(a.dateFin)}
                        </td>
                        <td className="text-sm">{formaterFcfa(a.montant)}</td>
                        <td><BadgeStatutAbonnement statut={a.statut} /></td>
                        <td className="text-right">
                          <button
                            type="button"
                            onClick={() => setAbonnementPaiements(a)}
                            className="btn-icon"
                            title="Voir les paiements"
                            aria-label={`Voir les paiements de l'abonnement ${a.id}`}
                          >
                            <Eye size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile : cartes */}
              <ul className="space-y-3 md:hidden">
                {pageAbos.content.map((a) => (
                  <li key={a.id} className="card p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold">{a.formuleNom}</div>
                        <div className="text-xs text-slate-600">
                          {a.utilisateurNom && a.utilisateurPrenom
                            ? `${a.utilisateurPrenom} ${a.utilisateurNom}`
                            : `Utilisateur #${a.utilisateurId}`}
                        </div>
                      </div>
                      <BadgeStatutAbonnement statut={a.statut} />
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <dt className="text-slate-500">Début</dt>
                        <dd>{formaterDate(a.dateDebut)}</dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Fin</dt>
                        <dd>{formaterDate(a.dateFin)}</dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Montant</dt>
                        <dd className="font-semibold">{formaterFcfa(a.montant)}</dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Abonnement</dt>
                        <dd className="font-mono">#{a.id}</dd>
                      </div>
                    </dl>
                    <button
                      type="button"
                      onClick={() => setAbonnementPaiements(a)}
                      className="btn btn-block mt-3"
                    >
                      <Eye size={14} /> Voir les paiements
                    </button>
                  </li>
                ))}
              </ul>

              {/* Pagination */}
              <Pagination
                page={pageAbos.number}
                totalPages={pageAbos.totalPages}
                onChange={setPage}
              />
            </>
          )}
        </section>
      )}

      {/* ===== Onglet Formules ===== */}
      {onglet === 'formules' && (
        <section>
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-600">
              {formulesActives.length} formule(s) active(s) sur {formules.length}.
            </p>
            <button
              type="button"
              onClick={() => setFormuleEditee(null)}
              className="btn btn-primary btn-block sm:w-auto"
            >
              <FilePlus2 size={14} /> Nouvelle formule
            </button>
          </div>

          {formules.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600">
              Aucune formule enregistrée. Crée la première !
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {formules.map((f) => (
                <article key={f.id} className={`card p-4 md:p-5 ${!f.active ? 'opacity-60' : ''}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold">{f.nom}</h3>
                      <p className="text-sm text-slate-600">
                        {formaterFcfa(f.prix)} · {f.dureeMois} mois
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        f.active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {f.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  {f.avantages.length > 0 && (
                    <ul className="mt-3 space-y-1 text-xs text-slate-700">
                      {f.avantages.slice(0, 3).map((av, i) => (
                        <li key={i}>• {av}</li>
                      ))}
                      {f.avantages.length > 3 && (
                        <li className="text-slate-500">+ {f.avantages.length - 3} autre(s)</li>
                      )}
                    </ul>
                  )}

                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => setFormuleEditee(f)}
                      className="btn btn-block sm:flex-1"
                    >
                      <Pencil size={14} /> Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFormule(f)}
                      className="btn btn-block sm:flex-1"
                    >
                      <Power size={14} /> {f.active ? 'Désactiver' : 'Activer'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ===== Modales ===== */}
      {formuleEditee !== undefined && (
        <ModaleFormule
          formule={formuleEditee}
          onFermer={() => setFormuleEditee(undefined)}
          onEnregistre={(f) => {
            setFormuleEditee(undefined);
            setMessage(`Formule « ${f.nom} » enregistrée.`);
            chargerFormules();
          }}
        />
      )}

      {abonnementPaiements && (
        <ModalePaiements
          abonnement={abonnementPaiements}
          onFermer={() => setAbonnementPaiements(null)}
        />
      )}
    </div>
  );
}

// ---------- Sous-composants ----------

function CarteKpi({
  icone,
  libelle,
  valeur,
  detail,
}: {
  icone: React.ReactNode;
  libelle: string;
  valeur: string | number;
  detail?: string;
}) {
  return (
    <div className="card p-3 md:p-4">
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
        {icone}
        <span>{libelle}</span>
      </div>
      <div className="mt-2 text-xl font-bold md:text-2xl">{valeur}</div>
      {detail && <div className="mt-1 text-xs text-slate-500">{detail}</div>}
    </div>
  );
}

function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-between gap-2 text-sm">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 0}
        className="btn"
      >
        ← Précédent
      </button>
      <span className="text-slate-600">
        Page {page + 1} / {totalPages}
      </span>
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages - 1}
        className="btn"
      >
        Suivant →
      </button>
    </div>
  );
}

function exporterCsv(abonnements: AbonnementDto[]) {
  if (abonnements.length === 0) return;

  const entetes = [
    'id', 'utilisateurId', 'utilisateur', 'formule',
    'montant', 'dateDebut', 'dateFin', 'statut', 'renouvellementAuto',
  ];

  const lignes = abonnements.map((a) => [
    a.id,
    a.utilisateurId,
    a.utilisateurNom && a.utilisateurPrenom
      ? `${a.utilisateurPrenom} ${a.utilisateurNom}`
      : `Utilisateur #${a.utilisateurId}`,
    a.formuleNom,
    a.montant,
    a.dateDebut,
    a.dateFin,
    a.statut,
    a.renouvellementAuto ? 'Oui' : 'Non',
  ]);

  const contenu = [entetes, ...lignes]
    .map((ligne) =>
      ligne.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','),
    )
    .join('\n');

  // BOM UTF-8 pour qu'Excel reconnaisse les accents
  const blob = new Blob(['\ufeff' + contenu], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = `abonnements-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(lien);
  lien.click();
  document.body.removeChild(lien);
  URL.revokeObjectURL(url);
}