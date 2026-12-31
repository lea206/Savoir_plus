// Écran 18 : Abonnement (élève) — catalogue + mes abonnements + FAQ + guide.
import {
  CheckCircle2, ChevronDown, Clock, CreditCard, Loader2, RefreshCw, X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ErreurApi } from '@/src/socle/api/client';
import {
  changerRenouvellementAuto, listerFormulesActives,
  listerMesAbonnements, resilierAbonnement,
} from '../api';
import ModaleSouscription from '../composants/ModaleSouscription';
import { BadgeStatutAbonnement } from '../composants/BadgesStatut';
import type { AbonnementDto, FormuleDto } from '../types';
import {
  abonnementDonneAcces, formaterDate, formaterFcfa, joursRestants,
} from '../utils';

const FAQ = [
  { q: 'Quand mon abonnement est-il activé ?',
    r: 'Dès que le paiement Mobile Money est confirmé (immédiat dans cette démo).' },
  { q: 'Que se passe-t-il si je résilie ?',
    r: "Ton accès reste ouvert jusqu'à la date de fin de la période déjà payée (RG-14)." },
  { q: 'Puis-je changer de formule ?',
    r: "Oui, tu peux souscrire à une nouvelle formule à tout moment. La nouvelle période démarre à la date du paiement." },
  { q: 'Le renouvellement est-il automatique ?',
    r: "Non par défaut. Tu peux l'activer à tout moment depuis le bloc « Mon abonnement actif »." },
  { q: 'Comment payer si je n\'ai pas de Mobile Money ?',
    r: 'Dans cette version, seuls Orange Money et MTN MoMo sont supportés (RG-15).' },
];

export default function PageAbonnement() {
  const naviguer = useNavigate();

  const [formules, setFormules] = useState<FormuleDto[]>([]);
  const [mesAbonnements, setMesAbonnements] = useState<AbonnementDto[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [action, setAction] = useState<string | null>(null);
  const [formuleChoisie, setFormuleChoisie] = useState<FormuleDto | null>(null);

  const charger = useCallback(async () => {
    setChargement(true);
    setErreur(null);
    try {
      const [fs, ms] = await Promise.all([listerFormulesActives(), listerMesAbonnements()]);
      setFormules(fs);
      setMesAbonnements(ms);
    } catch (e) {
      setErreur(e instanceof ErreurApi ? e.message : 'Impossible de charger les données.');
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  const abonnementActif = mesAbonnements.find((a) => abonnementDonneAcces(a.statut, a.dateFin)) ?? null;
  const historique = mesAbonnements.filter((a) => a !== abonnementActif);

  // Prix mensuel de référence (formule 1 mois) pour calculer les économies
  const prixMensuelReference = useMemo(() => {
    const mensuel = formules.find((f) => f.dureeMois === 1);
    return mensuel?.prix ?? null;
  }, [formules]);

  async function basculerRenouvellement(a: AbonnementDto) {
    setAction(`renouv-${a.id}`);
    try {
      await changerRenouvellementAuto(a.id, !a.renouvellementAuto);
      await charger();
    } catch (e) {
      setErreur(e instanceof ErreurApi ? e.message : 'Erreur lors du changement.');
    } finally {
      setAction(null);
    }
  }

  async function resilier(a: AbonnementDto) {
    if (!window.confirm(`Résilier l'abonnement « ${a.formuleNom} » ?\nTu garderas l'accès jusqu'au ${formaterDate(a.dateFin)}.`)) return;
    setAction(`resil-${a.id}`);
    try {
      await resilierAbonnement(a.id);
      await charger();
    } catch (e) {
      setErreur(e instanceof ErreurApi ? e.message : 'Erreur lors de la résiliation.');
    } finally {
      setAction(null);
    }
  }

  if (chargement) {
    return (
      <div className="flex items-center justify-center p-12 text-slate-500">
        <Loader2 size={20} className="mr-2 animate-spin" /> Chargement…
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <header className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl">Abonnement</h1>
        <p className="mt-1 text-sm text-slate-600 md:text-base">
          Choisis la formule qui te convient et accède aux leçons réservées.
        </p>
      </header>

      {erreur && <div className="alert alert-danger mb-6" role="alert">{erreur}</div>}

      {/* ===== Abonnement actif ===== */}
      {abonnementActif ? (
        <section className="card mb-8 p-4 md:p-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <CheckCircle2 size={20} className="text-emerald-600" />
                <h2 className="text-lg md:text-xl">Abonnement actif : {abonnementActif.formuleNom}</h2>
                <BadgeStatutAbonnement statut={abonnementActif.statut} />
              </div>
              <p className="mt-2 text-sm text-slate-600">
                Du {formaterDate(abonnementActif.dateDebut)} au {formaterDate(abonnementActif.dateFin)} ·{' '}
                <strong>{formaterFcfa(abonnementActif.montant)}</strong>
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-700">
                <Clock size={14} /> {joursRestants(abonnementActif.dateFin)} jour(s) restant(s)
              </p>
              {abonnementActif.statut === 'RESILIE' && (
                <p className="mt-2 text-sm text-amber-700">
                  Abonnement résilié — l'accès reste ouvert jusqu'à la date de fin.
                </p>
              )}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row md:flex-col">
              <button
                type="button"
                onClick={() => basculerRenouvellement(abonnementActif)}
                disabled={action === `renouv-${abonnementActif.id}`}
                className="btn btn-block sm:w-auto md:w-full"
              >
                {action === `renouv-${abonnementActif.id}`
                  ? <Loader2 size={14} className="animate-spin" />
                  : <RefreshCw size={14} />}
                Renouvellement auto : {abonnementActif.renouvellementAuto ? 'activé' : 'désactivé'}
              </button>
              {abonnementActif.statut === 'ACTIF' && (
                <button
                  type="button"
                  onClick={() => resilier(abonnementActif)}
                  disabled={action === `resil-${abonnementActif.id}`}
                  className="btn btn-block sm:w-auto md:w-full"
                >
                  {action === `resil-${abonnementActif.id}`
                    ? <Loader2 size={14} className="animate-spin" />
                    : <X size={14} />}
                  Résilier
                </button>
              )}
            </div>
          </div>
        </section>
      ) : (
        <section className="mb-8 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center md:p-6">
          <CreditCard size={28} className="mx-auto text-slate-400" />
          <p className="mt-2 text-sm text-slate-700 md:text-base">
            Tu n'as pas d'abonnement actif pour le moment.
          </p>
        </section>
      )}

      {/* ===== Catalogue ===== */}
      <section className="mb-8">
        <div className="titre-section">
          <h2 className="text-xl md:text-2xl">Formules disponibles</h2>
        </div>

        {formules.length === 0 ? (
          <p className="text-sm text-slate-500">Aucune formule disponible pour l'instant.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {formules.map((f) => {
              const economie = prixMensuelReference
                ? prixMensuelReference * f.dureeMois - f.prix
                : 0;
              return (
                <article key={f.id} className="card flex flex-col p-4 md:p-6">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-bold">{f.nom}</h3>
                    {economie > 0 && (
                      <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 whitespace-nowrap">
                        Économise {formaterFcfa(economie)}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-2xl font-bold text-blue-700 md:text-3xl">
                    {formaterFcfa(f.prix)}
                  </p>
                  <p className="text-sm text-slate-600">pour {f.dureeMois} mois</p>

                  <ul className="mt-4 flex-1 space-y-2 text-sm text-slate-700">
                    {f.avantages.map((av, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                        <span>{av}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => setFormuleChoisie(f)}
                    className="btn btn-primary btn-block mt-6"
                  >
                    Souscrire
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ===== Historique ===== */}
      {historique.length > 0 && (
        <section className="mb-8">
          <div className="titre-section">
            <h2 className="text-xl md:text-2xl">Historique</h2>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {historique.map((a) => (
              <div key={a.id} className="card p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold">{a.formuleNom}</h3>
                  <BadgeStatutAbonnement statut={a.statut} />
                </div>
                <p className="mt-2 text-sm text-slate-600">
                  Du {formaterDate(a.dateDebut)} au {formaterDate(a.dateFin)}
                </p>
                <p className="text-sm text-slate-600">{formaterFcfa(a.montant)}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ===== Comment ça marche ===== */}
      <section className="mt-12">
        <div className="titre-section">
          <h2 className="text-xl md:text-2xl">Comment ça marche ?</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <EtapeApp numero={1} titre="Choisis ta formule"
            texte="Mensuel, trimestriel ou annuel : sélectionne le rythme qui te convient." />
          <EtapeApp numero={2} titre="Paie par Mobile Money"
            texte="Orange Money ou MTN MoMo, en quelques secondes. Aucune carte bancaire nécessaire." />
          <EtapeApp numero={3} titre="Accède aux leçons"
            texte="Ton abonnement est activé immédiatement après paiement. Toutes les leçons réservées sont débloquées." />
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="mt-12">
        <div className="titre-section">
          <h2 className="text-xl md:text-2xl">Questions fréquentes</h2>
        </div>
        <div className="space-y-2">
          {FAQ.map((item, i) => (
            <details key={i} className="card p-4 group">
              <summary className="cursor-pointer list-none flex items-center justify-between gap-2 font-medium">
                <span>{item.q}</span>
                <ChevronDown size={18} className="shrink-0 transition group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm text-slate-700">{item.r}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ===== Modale ===== */}
      {formuleChoisie && (
        <ModaleSouscription
          formule={formuleChoisie}
          onFermer={() => setFormuleChoisie(null)}
          onSouscrit={(reponse, contexte) => {
            setFormuleChoisie(null);
            naviguer('/eleve/paiement', {
              state: {
                formule: formuleChoisie,
                reference: reponse.reference,
                operateur: contexte.operateur,
                numeroMobileMoney: contexte.numeroMobileMoney,
              },
            });
          }}
        />
      )}
    </div>
  );
}

function EtapeApp({ numero, titre, texte }: { numero: number; titre: string; texte: string }) {
  return (
    <div className="card p-4 md:p-6">
      <div className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
        {numero}
      </div>
      <h3 className="mt-3 font-semibold">{titre}</h3>
      <p className="mt-1 text-sm text-slate-600">{texte}</p>
    </div>
  );
}