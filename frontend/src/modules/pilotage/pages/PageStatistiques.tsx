// Écran 23 des maquettes : Statistiques
import { Clock, Download, Eye, TrendingDown, Users } from 'lucide-react';
import { useCallback, useState } from 'react';
import EtatsDonnees from '@/src/socle/composants/EtatsDonnees';
import { useDonnees } from '@/src/socle/hooks/useDonnees';
import { telechargerCsv } from '@/src/socle/utils/csv';
import { lireStatistiques } from '../api';
import { Anneau, Barres, ChoixPeriode, Colonnes, Indicateur, Vignette } from '../composants/elements';
import GraphiqueLignes from '../composants/GraphiqueLignes';
import '../composants/pilotage.css';
import type { Periode, Statistiques } from '../types';
import { duree, libelleJour, nombre } from '../utils';

function telecharger(s: Statistiques, periode: Periode) {
  telechargerCsv(`savoirplus-statistiques-${periode}j.csv`, [
    ['Période (jours)', periode],
    ['Leçons suivies', s.chiffres.leconsSuivies],
    ['Temps de visionnage (s)', s.chiffres.tempsVisionne],
    ['Élèves actifs', s.chiffres.elevesActifs],
    ['Taux de résiliation (%)', String(s.chiffres.tauxResiliation).replace('.', ',')],
    [],
    ['Date', 'Leçons suivies', 'Inscriptions'],
    ...s.evolution.map((p) => [p.jour, p.lecons, p.inscriptions]),
    [],
    ['Matière', 'Vues'],
    ...s.vuesParMatiere.map((p) => [p.nom, p.valeur]),
    [],
    ['Leçon', 'Matière', 'Vues', "Vue jusqu'au bout (%)"],
    ...s.plusVues.map((l) => [l.titre, l.matiere, l.vues, l.vueJusquAuBout]),
    [],
    ['Classe', 'Élèves'],
    ...s.elevesParClasse.map((p) => [p.nom, p.valeur]),
  ]);
}

export default function PageStatistiques() {
  const [periode, setPeriode] = useState<Periode>(30);
  const charger = useCallback(() => lireStatistiques(periode), [periode]);
  const { donnees: s, erreur, chargement, recharger } = useDonnees(charger);
  const suffixe = periode === 365 ? 'sur 12 mois' : `sur ${periode} jours`;

  return (
    <div className="pil col gap-4">
      <div className="page-header">
        <div>
          <h1>Statistiques</h1>
          <p className="desc">Activité de la plateforme, audience des leçons et abonnements.</p>
        </div>
        <div className="actions">
          <ChoixPeriode valeurs={[7, 30, 365]} choisie={periode} changer={setPeriode} />
          <button type="button" className="btn btn-secondary" disabled={!s || chargement} onClick={() => s && telecharger(s, periode)}>
            <Download size={18} aria-hidden="true" /> Rapport
          </button>
        </div>
      </div>

      <EtatsDonnees chargement={chargement && !s} erreur={erreur} onReessayer={recharger}>
        {s && (
          <>
            <div className="grid grid-4 kpis">
              <Indicateur icone={Eye} teinte="blue" valeur={nombre(s.chiffres.leconsSuivies)} libelle={`Leçons suivies ${suffixe}`} />
              <Indicateur icone={Clock} teinte="green" valeur={duree(s.chiffres.tempsVisionne)} libelle="Visionnage de ces leçons" />
              <Indicateur icone={Users} teinte="violet" valeur={nombre(s.chiffres.elevesActifs)} libelle={`Élèves actifs ${suffixe}`} />
              <Indicateur icone={TrendingDown} teinte="red" valeur={`${s.chiffres.tauxResiliation.toLocaleString('fr-FR')} %`} libelle="Abonnements en cours résiliés" />
            </div>

            <section className="card">
              <div className="card-header"><h3>Leçons suivies et nouveaux élèves</h3></div>
              <div className="card-body">
                <GraphiqueLignes
                  titre="Leçons suivies et inscriptions"
                  libelles={s.evolution.map((p) => libelleJour(p.jour, s.evolution.length === 12))}
                  series={[
                    { nom: 'Leçons suivies', valeurs: s.evolution.map((p) => p.lecons) },
                    { nom: 'Inscriptions', valeurs: s.evolution.map((p) => p.inscriptions) },
                  ]}
                />
              </div>
            </section>

            <div className="grid grid-2">
              <section className="card">
                <div className="card-header"><h3>Vues par matière</h3><span className="xsmall muted">depuis le début</span></div>
                <div className="card-body"><Colonnes parts={s.vuesParMatiere} /></div>
              </section>
              <section className="card">
                <div className="card-header"><h3>Leçons les plus vues</h3><span className="xsmall muted">depuis le début</span></div>
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>Leçon</th><th className="num">Vues</th><th className="num">Vue jusqu'au bout</th></tr></thead>
                    <tbody>
                      {s.plusVues.map((l) => (
                        <tr key={l.id}>
                          <td>
                            <div className="cell-main">
                              <Vignette symbole={l.symbole} matiere={l.matiere} couleur={l.couleur} />
                              <div><strong>{l.titre}</strong><span className="sub">{l.matiere}</span></div>
                            </div>
                          </td>
                          <td className="num">{nombre(l.vues)}</td>
                          <td className="num">{l.vueJusquAuBout} %</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>

            <div className="grid grid-3">
              <section className="card">
                <div className="card-header"><h3>Élèves par classe</h3></div>
                <div className="card-body"><Barres parts={s.elevesParClasse} /></div>
              </section>
              <section className="card">
                <div className="card-header"><h3>Qualité vidéo choisie</h3></div>
                <div className="card-body"><Anneau parts={s.qualites} /></div>
              </section>
              <section className="card">
                <div className="card-header"><h3>Appareils</h3></div>
                <div className="card-body"><Barres parts={s.appareils} pourcent /></div>
              </section>
            </div>
          </>
        )}
      </EtatsDonnees>
    </div>
  );
}
