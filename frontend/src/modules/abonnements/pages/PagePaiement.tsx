// Écran 19 : Paiement Mobile Money (simulé).
import {
  AlertCircle, CheckCircle2, Clock, CreditCard, Loader2, Smartphone, XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ErreurApi } from '@/src/socle/api/client';
import { simulerPaiement } from '../api';
import { BadgeStatutPaiement } from '../composants/BadgesStatut';
import type { FormuleDto, Operateur, PaiementDto } from '../types';
import {
  formaterDateHeure, formaterFcfa, LIBELLES_OPERATEUR,
} from '../utils';

type EtatNavigation = {
  formule?: FormuleDto;
  reference?: string;
  operateur?: Operateur;
  numeroMobileMoney?: string;
};

const DUREE_TIMER_SECONDES = 5 * 60;

const GUIDES_USSD: Record<Operateur, { titre: string; etapes: string[] }> = {
  ORANGE_MONEY: {
    titre: 'Orange Money',
    etapes: [
      'Compose #144# sur ton téléphone',
      "Choisis « Paiement marchand »",
      'Saisis le code marchand affiché',
      'Valide le montant et ton code PIN',
    ],
  },
  MTN_MOMO: {
    titre: 'MTN MoMo',
    etapes: [
      'Compose *126# sur ton téléphone',
      "Choisis « Payer un marchand »",
      'Saisis le code marchand affiché',
      'Valide le montant et ton code PIN',
    ],
  },
};

export default function PagePaiement() {
  const { state } = useLocation() as { state: EtatNavigation | null };
  const naviguer = useNavigate();

  const reference = state?.reference;
  const formule = state?.formule;
  const operateur = state?.operateur;
  const numero = state?.numeroMobileMoney;

  const [resultat, setResultat] = useState<PaiementDto | null>(null);
  const [enCours, setEnCours] = useState<'succes' | 'echec' | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [secondes, setSecondes] = useState(DUREE_TIMER_SECONDES);

  // Timer décompte (s'arrête quand un résultat est affiché ou à expiration)
  useEffect(() => {
    if (resultat || secondes <= 0) return;
    const t = setInterval(() => setSecondes((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [resultat, secondes]);

  const expire = secondes <= 0;
  const mm = Math.floor(secondes / 60);
  const ss = secondes % 60;

  async function simuler(succes: boolean) {
    if (!reference || expire) return;
    setErreur(null);
    setEnCours(succes ? 'succes' : 'echec');
    try {
      const p = await simulerPaiement(reference, succes);
      setResultat(p);
    } catch (e) {
      setErreur(e instanceof ErreurApi ? e.message : 'Erreur lors de la simulation.');
    } finally {
      setEnCours(null);
    }
  }

  if (!reference) {
    return (
      <div className="p-4 md:p-6 lg:p-8">
        <div className="mx-auto max-w-md rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
          <CreditCard size={32} className="mx-auto text-slate-400" />
          <h1 className="mt-3 text-lg font-semibold">Aucun paiement en cours</h1>
          <p className="mt-1 text-sm text-slate-600">
            Choisis une formule pour démarrer une souscription.
          </p>
          <Link to="/eleve/abonnement" className="btn btn-primary mt-4 inline-flex">
            Voir les formules
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-2xl md:text-3xl">Paiement Mobile Money</h1>
        <p className="mt-1 text-sm text-slate-600 md:text-base">
          Simulation du paiement — aucune transaction réelle n'est effectuée (RG-15).
        </p>

        {/* Récapitulatif */}
        <section className="card mt-6 p-4 md:p-6">
          <h2 className="text-lg font-semibold">Récapitulatif</h2>
          <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {formule && (
              <>
                <div>
                  <dt className="text-xs uppercase text-slate-500">Formule</dt>
                  <dd className="font-semibold">{formule.nom}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase text-slate-500">Durée</dt>
                  <dd>{formule.dureeMois} mois</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase text-slate-500">Montant</dt>
                  <dd className="font-bold text-blue-700">{formaterFcfa(formule.prix)}</dd>
                </div>
              </>
            )}
            {operateur && (
              <div>
                <dt className="text-xs uppercase text-slate-500">Opérateur</dt>
                <dd className="flex items-center gap-1.5">
                  <Smartphone size={14} /> {LIBELLES_OPERATEUR[operateur]}
                </dd>
              </div>
            )}
            {numero && (
              <div>
                <dt className="text-xs uppercase text-slate-500">Numéro</dt>
                <dd className="font-mono text-sm">{numero}</dd>
              </div>
            )}
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase text-slate-500">Référence</dt>
              <dd className="font-mono text-sm break-all">{reference}</dd>
            </div>
          </dl>
        </section>

        {erreur && (
          <div className="alert alert-danger mt-4 flex items-start gap-2" role="alert">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{erreur}</span>
          </div>
        )}

        {/* Résultat */}
        {resultat && (
          <section
            className={`card mt-4 p-4 md:p-6 ${
              resultat.statut === 'REUSSI'
                ? 'border-emerald-300 bg-emerald-50'
                : 'border-rose-300 bg-rose-50'
            }`}
          >
            <div className="flex items-start gap-3">
              {resultat.statut === 'REUSSI'
                ? <CheckCircle2 size={28} className="shrink-0 text-emerald-600" />
                : <XCircle size={28} className="shrink-0 text-rose-600" />}
              <div className="min-w-0">
                <h2 className="text-lg font-bold">
                  {resultat.statut === 'REUSSI' ? 'Paiement réussi' : 'Paiement échoué'}
                </h2>
                <p className="mt-1 text-sm text-slate-700">
                  {resultat.statut === 'REUSSI'
                    ? 'Ton abonnement est maintenant actif. Bon apprentissage !'
                    : 'Le paiement a échoué. Tu peux réessayer ou choisir une autre formule.'}
                </p>
                <dl className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs uppercase text-slate-500">Montant</dt>
                    <dd className="font-semibold">{formaterFcfa(resultat.montant)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase text-slate-500">Opérateur</dt>
                    <dd>{LIBELLES_OPERATEUR[resultat.operateur]}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase text-slate-500">Date</dt>
                    <dd>{formaterDateHeure(resultat.datePaiement)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase text-slate-500">Statut</dt>
                    <dd><BadgeStatutPaiement statut={resultat.statut} /></dd>
                  </div>
                </dl>

                <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row">
                  <Link to="/eleve/abonnement" className="btn btn-block sm:w-auto">
                    Retour à mes abonnements
                  </Link>
                  {resultat.statut === 'REUSSI' && (
                    <Link to="/eleve/acces-abonnes" className="btn btn-primary btn-block sm:w-auto">
                      Accéder aux leçons réservées
                    </Link>
                  )}
                  {resultat.statut === 'ECHOUE' && (
                    <button
                      type="button"
                      onClick={() => naviguer('/eleve/abonnement')}
                      className="btn btn-primary btn-block sm:w-auto"
                    >
                      Réessayer
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Guide USSD */}
        {!resultat && operateur && (
          <section className="card mt-4 p-4 md:p-6">
            <h2 className="text-lg font-semibold">
              Comment payer avec {GUIDES_USSD[operateur].titre}
            </h2>
            <ol className="mt-3 space-y-2 text-sm">
              {GUIDES_USSD[operateur].etapes.map((etape, i) => (
                <li key={i} className="flex gap-2">
                  <span className="shrink-0 font-mono text-xs bg-slate-100 rounded px-2 py-0.5">
                    {i + 1}
                  </span>
                  <span>{etape}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Simulation + timer */}
        {!resultat && (
          <section className="card mt-4 p-4 md:p-6">
            {!expire ? (
              <p className="mb-3 flex items-center gap-1.5 text-sm text-slate-600">
                <Clock size={14} />
                Cette référence expire dans{' '}
                <strong className="font-mono">
                  {mm}:{String(ss).padStart(2, '0')}
                </strong>
              </p>
            ) : (
              <div className="alert alert-danger mb-3 flex items-start gap-2">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <span>Session expirée. Recommence une souscription pour obtenir une nouvelle référence.</span>
              </div>
            )}

            <h2 className="text-lg font-semibold">Simuler le paiement</h2>
            <p className="mt-1 text-sm text-slate-600">
              Choisis l'issue du paiement pour tester le cycle de vie d'un abonnement (RG-14).
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => simuler(true)}
                disabled={enCours !== null || expire}
                className="btn btn-primary btn-block"
              >
                {enCours === 'succes' ? (
                  <><Loader2 size={16} className="animate-spin" /> Traitement…</>
                ) : (
                  <><CheckCircle2 size={16} /> Paiement réussi</>
                )}
              </button>
              <button
                type="button"
                onClick={() => simuler(false)}
                disabled={enCours !== null || expire}
                className="btn btn-block"
              >
                {enCours === 'echec' ? (
                  <><Loader2 size={16} className="animate-spin" /> Traitement…</>
                ) : (
                  <><XCircle size={16} /> Paiement échoué</>
                )}
              </button>
            </div>
          </section>
        )}

        {/* Après le paiement */}
        {!resultat && (
          <section className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-semibold">Que se passe-t-il après le paiement ?</h3>
            <ul className="mt-2 space-y-1 text-sm text-slate-700">
              <li>• Ton abonnement est activé immédiatement après confirmation</li>
              <li>• Toutes les leçons réservées sont débloquées</li>
              <li>• Un récapitulatif est disponible dans « Mon abonnement »</li>
              <li>• Aucune donnée bancaire n'est enregistrée (simulation RG-15)</li>
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}