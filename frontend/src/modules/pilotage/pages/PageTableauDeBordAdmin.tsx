// Écran 22 des maquettes : Tableau de bord administrateur
import { BookOpen, CreditCard, Flag, Network, Pencil, Plus, UserPlus, Users, Video, Wallet, type LucideIcon } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeStatutLecon } from '@/src/modules/gestion-lecons/composants/BadgesLecon';
import EtatsDonnees from '@/src/socle/composants/EtatsDonnees';
import { useDonnees } from '@/src/socle/hooks/useDonnees';
import { useSession } from '@/src/socle/session/session';
import { lireTableauDeBord } from '../api';
import { Anneau, ChoixPeriode, Indicateur, Vignette } from '../composants/elements';
import GraphiqueLignes from '../composants/GraphiqueLignes';
import '../composants/pilotage.css';
import type { Periode, TableauAdmin } from '../types';
import { ilYA, libelleJour, nombre } from '../utils';

const ICONES: Record<TableauAdmin['evenements'][number]['type'], [LucideIcon, string]> = {
  LECON: [Video, 'ic-blue'],
  SIGNALEMENT: [Flag, 'ic-red'],
  ABONNEMENT: [CreditCard, 'ic-green'],
  INSCRIPTION: [UserPlus, 'ic-violet'],
};

const pluriel = (n: number, un: string, plusieurs: string) => `${nombre(n)} ${n > 1 ? plusieurs : un}`;

export default function PageTableauDeBordAdmin() {
  const [periode, setPeriode] = useState<Periode>(14);
  const charger = useCallback(() => lireTableauDeBord(periode), [periode]);
  const { donnees, erreur, chargement, recharger } = useDonnees(charger);

  return (
    <div className="pil col gap-4">
      <EtatsDonnees chargement={chargement && !donnees} erreur={erreur} onReessayer={recharger}>
        {donnees && <Contenu tableau={donnees} periode={periode} changer={setPeriode} />}
      </EtatsDonnees>
    </div>
  );
}

function Contenu({ tableau, periode, changer }: { tableau: TableauAdmin; periode: Periode; changer: (p: Periode) => void }) {
  const prenom = useSession()?.utilisateur.prenom;
  const i = tableau.indicateurs;
  const date = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Douala',
  });
  const ecart = i.revenuMoisPrecedent
    ? Math.round((100 * (i.revenuMois - i.revenuMoisPrecedent)) / i.revenuMoisPrecedent)
    : null;

  return (
    <>
      <section className="banner" style={{ minHeight: 170 }}>
        <div className="bg" style={{ backgroundImage: "url('/images/bg-bibliotheque.jpg')" }} />
        <div className="overlay" />
        <div className="inner">
          <span className="small">{date.charAt(0).toUpperCase() + date.slice(1)}</span>
          <h1>Bonjour{prenom ? `, ${prenom}` : ''}</h1>
          <p>
            {pluriel(i.brouillons, 'leçon en brouillon', 'leçons en brouillon')} et{' '}
            {pluriel(i.aModerer, 'commentaire à modérer', 'commentaires à modérer')}.
          </p>
          <div className="flex gap-2 wrap mt-2">
            <Link className="btn btn-white" to="/admin/lecons/ajout"><Plus size={18} aria-hidden="true" /> Ajouter une leçon</Link>
            <Link className="btn btn-outline-white" to="/admin/moderation"><Flag size={18} aria-hidden="true" /> Modérer ({i.aModerer})</Link>
          </div>
        </div>
      </section>

      <div className="grid grid-4 kpis">
        <Indicateur icone={Users} teinte="blue" valeur={nombre(i.eleves)} libelle="Élèves inscrits" detail={`+${nombre(i.nouveauxElevesMois)} ce mois`} />
        <Indicateur icone={Video} teinte="violet" valeur={nombre(i.leconsPubliees)} libelle="Leçons publiées" detail={`+${nombre(i.publieesSemaine)} sur 7 jours`} />
        <Indicateur icone={CreditCard} teinte="green" valeur={nombre(i.abonnesActifs)} libelle="Abonnés actifs" />
        <Indicateur
          icone={Wallet}
          teinte="amber"
          valeur={nombre(i.revenuMois)}
          libelle="Revenu du mois (FCFA)"
          detail={ecart === null ? undefined : `${ecart > 0 ? '+' : ''}${ecart} % / mois dernier`}
        />
      </div>

      <div className="pil-deux">
        <section className="card">
          <div className="card-header wrap">
            <div>
              <h3>Leçons suivies</h3>
              <span className="xsmall muted">À la date de dernière lecture de chaque élève</span>
            </div>
            <ChoixPeriode valeurs={[14, 30, 365]} choisie={periode} changer={changer} />
          </div>
          <div className="card-body">
            <GraphiqueLignes
              titre="Leçons suivies et élèves actifs"
              libelles={tableau.activite.map((p) => libelleJour(p.jour, tableau.activite.length === 12))}
              series={[
                { nom: 'Leçons suivies', valeurs: tableau.activite.map((p) => p.lecons) },
                { nom: 'Élèves actifs', valeurs: tableau.activite.map((p) => p.eleves) },
              ]}
            />
          </div>
        </section>
        <section className="card">
          <div className="card-header"><h3>Accès aux leçons</h3></div>
          <div className="card-body col gap-3">
            <Anneau
              centre="leçons"
              parts={[{ nom: 'Gratuites', valeur: i.gratuites }, { nom: 'Abonnés', valeur: i.reservees }]}
            />
            <Link className="btn btn-soft btn-sm" to="/admin/statistiques">Statistiques détaillées</Link>
          </div>
        </section>
      </div>

      <div className="pil-deux">
        <section className="card">
          <div className="card-header"><h3>Dernières leçons</h3><Link className="small" to="/admin/lecons">Toutes les leçons</Link></div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Leçon</th><th>Statut</th><th className="num">Vues</th><th>Modifiée</th><th><span className="sr-only">Action</span></th></tr></thead>
              <tbody>
                {tableau.dernieresLecons.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <div className="cell-main">
                        <Vignette symbole={l.symbole} matiere={l.matiere} couleur={l.couleur} />
                        <div><strong>{l.titre}</strong><span className="sub">{l.classe} · {l.matiere}</span></div>
                      </div>
                    </td>
                    <td><BadgeStatutLecon statut={l.statut} /></td>
                    <td className="num">{nombre(l.vues)}</td>
                    <td className="small">{ilYA(l.modifiee)}</td>
                    <td>
                      <Link className="btn-icon" to={`/admin/lecons/${l.id}/modifier`} aria-label={`Modifier « ${l.titre} »`}><Pencil size={16} /></Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="card">
          <div className="card-header"><h3>Activité récente</h3></div>
          {tableau.evenements.length === 0 && <p className="card-body small muted">Aucune activité pour le moment.</p>}
          {tableau.evenements.map((e, n) => {
            const [Icone, teinte] = ICONES[e.type];
            return (
              <div className="pil-evenement" key={n}>
                <span className={`ic ${teinte}`}><Icone size={16} aria-hidden="true" /></span>
                <span>{e.texte}</span>
                <time dateTime={e.date}>{ilYA(e.date)}</time>
              </div>
            );
          })}
        </section>
      </div>

      <h2 style={{ fontSize: 20 }}>Accès rapides</h2>
      <div className="grid grid-4 kpis">
        {([
          ['/admin/systemes', Network, 'blue', 'Niveaux et matières', `${pluriel(i.systemes, 'système', 'systèmes')} · ${pluriel(i.classes, 'classe', 'classes')}`],
          ['/admin/utilisateurs', Users, 'violet', 'Utilisateurs', `${pluriel(i.eleves, 'élève', 'élèves')} · ${pluriel(i.admins, 'admin', 'admins')}`],
          ['/admin/abonnements', BookOpen, 'green', 'Abonnements', pluriel(i.formules, 'formule', 'formules')],
          ['/admin/moderation', Flag, 'red', 'Modération', `${nombre(i.aModerer)} à traiter`],
        ] as [string, LucideIcon, string, string, string][]).map(([vers, Icone, teinte, titre, detail]) => (
          <Link className="card card-link kpi" key={vers} to={vers}>
            <span className={`ic ic-${teinte}`}><Icone size={20} aria-hidden="true" /></span>
            <strong>{titre}</strong>
            <span className="small muted">{detail}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
