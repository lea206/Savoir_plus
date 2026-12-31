// Écran 20 : Accès abonnés — paywall et bénéfices.
import {
  ArrowRight, BookOpen, CheckCircle2, ChevronDown, Crown, Loader2, Lock,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ErreurApi } from '@/src/socle/api/client';
import { listerMesAbonnements } from '../api';
import { BadgeStatutAbonnement } from '../composants/BadgesStatut';
import type { AbonnementDto } from '../types';
import { abonnementDonneAcces, formaterDate } from '../utils';

const BENEFICES = [
  'Accès illimité à toutes les leçons réservées',
  'Téléchargement des fiches PDF et supports',
  'Progression sauvegardée sur tous les appareils',
  'Historique complet de tes leçons',
  'Accès prioritaire aux nouveautés',
];

const FAQ_PAYWALL = [
  { q: 'Pourquoi certaines leçons sont-elles réservées ?',
    r: "Les leçons réservées sont produites par des enseignants partenaires et nécessitent un financement pour leur production. L'abonnement permet de les rémunérer." },
  { q: 'Puis-je essayer avant de payer ?',
    r: "Oui, toutes les leçons gratuites restent accessibles sans abonnement. Tu peux les consulter dans le catalogue pour découvrir la qualité des contenus." },
  { q: 'Mon abonnement est-il renouvelé automatiquement ?',
    r: "Non par défaut. Tu peux l'activer à tout moment depuis « Mon abonnement »." },
];

export default function PageLeconReservee() {
  const [abonnements, setAbonnements] = useState<AbonnementDto[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    listerMesAbonnements()
      .then(setAbonnements)
      .catch((e) => setErreur(e instanceof ErreurApi ? e.message : 'Impossible de vérifier ton accès.'))
      .finally(() => setChargement(false));
  }, []);

  const actif = abonnements.find((a) => abonnementDonneAcces(a.statut, a.dateFin));

  if (chargement) {
    return (
      <div className="flex items-center justify-center p-12 text-slate-500">
        <Loader2 size={20} className="mr-2 animate-spin" /> Vérification de l'accès…
      </div>
    );
  }

  if (erreur) {
    return (
      <div className="p-4 md:p-6 lg:p-8">
        <div className="alert alert-danger">{erreur}</div>
      </div>
    );
  }

  // ====== PAYWALL (non abonné) ======
  if (!actif) {
    return (
      <div className="p-4 md:p-6 lg:p-8">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white md:p-10">
            <Lock size={40} />
            <h1 className="mt-4 text-2xl font-bold md:text-3xl">
              Contenu réservé aux abonnés
            </h1>
            <p className="mt-2 text-sm text-blue-100 md:text-base">
              Débloque toutes les leçons réservées, les fiches PDF et bien plus encore.
            </p>
            <Link to="/eleve/abonnement" className="btn mt-6 inline-flex bg-white text-blue-700 hover:bg-blue-50">
              Voir les formules <ArrowRight size={16} />
            </Link>
          </div>

          <section className="card mt-8 p-5 md:p-8">
            <h2 className="text-lg font-bold md:text-xl">Ce que ton abonnement débloque</h2>
            <ul className="mt-4 space-y-3">
              {BENEFICES.map((b, i) => (
                <li key={i} className="flex items-start gap-2 text-sm md:text-base">
                  <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-600" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="mb-3 text-lg font-bold md:text-xl">Questions fréquentes</h2>
            <div className="space-y-2">
              {FAQ_PAYWALL.map((item, i) => (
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

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link to="/eleve/abonnement" className="btn btn-primary btn-block sm:w-auto">
              <Crown size={16} /> Choisir une formule
            </Link>
            <Link to="/eleve/exploration" className="btn btn-block sm:w-auto">
              <BookOpen size={16} /> Voir les leçons gratuites
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ====== ABONNÉ ======
  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-wrap items-center gap-2">
          <CheckCircle2 size={24} className="text-emerald-600" />
          <h1 className="text-2xl md:text-3xl">Accès abonnés</h1>
        </div>
        <p className="mt-2 text-sm text-slate-600 md:text-base">
          Tu as accès à toutes les leçons réservées grâce à ton abonnement.
        </p>

        <section className="card mt-6 p-4 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Crown size={18} className="text-amber-600" />
                <span className="font-semibold">{actif.formuleNom}</span>
                <BadgeStatutAbonnement statut={actif.statut} />
              </div>
              <p className="mt-2 text-sm text-slate-600">
                Valable jusqu'au {formaterDate(actif.dateFin)}
              </p>
              {actif.statut === 'RESILIE' && (
                <p className="mt-1 text-sm text-amber-700">
                  Abonnement résilié — accès conservé jusqu'à la date de fin.
                </p>
              )}
            </div>
            <Link to="/eleve/abonnement" className="btn btn-block sm:w-auto">
              Gérer mon abonnement
            </Link>
          </div>
        </section>

        <section className="card mt-6 p-5 md:p-8">
          <h2 className="text-lg font-bold md:text-xl">Explore les leçons réservées</h2>
          <p className="mt-2 text-sm text-slate-700 md:text-base">
            Rends-toi dans le catalogue pour découvrir toutes les leçons auxquelles ton
            abonnement te donne accès. Filtre par matière, classe ou chapitre pour trouver
            ton prochain apprentissage.
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <Link to="/eleve/exploration" className="btn btn-primary btn-block sm:w-auto">
              <BookOpen size={16} /> Explorer le catalogue
            </Link>
            <Link to="/eleve" className="btn btn-block sm:w-auto">
              Tableau de bord
            </Link>
          </div>
        </section>

        <section className="mt-6">
          <h2 className="mb-3 text-lg font-bold md:text-xl">Tes avantages</h2>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {BENEFICES.map((b, i) => (
              <li key={i} className="card flex items-start gap-2 p-4 text-sm">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}