// Écran 06 des maquettes : Tableau de bord élève
import { Bookmark, Clock, CloudOff, Target, Video } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CarteLecon from '@/src/socle/composants/CarteLecon';
import { useLangue } from '@/src/socle/langue/langue';
import { lireTableauDeBord } from '../api';
import BanniereEleve from '../composants/BanniereEleve';
import { textesTableau } from '../textesTableau';
import type { TableauDeBord } from '../types';

/** 33600 secondes donnent « 9 h 20 » ; moins d'une heure, « 25 min ». */
function formaterTemps(secondes: number) {
  const minutes = Math.floor(secondes / 60);
  const heures = Math.floor(minutes / 60);
  return heures ? `${heures} h ${String(minutes % 60).padStart(2, '0')}` : `${minutes} min`;
}

function Squelette({ texte }: { texte: string }) {
  return (
    <>
      <p className="sr-only" role="status">{texte}</p>
      <div className="skeleton" style={{ height: 238, borderRadius: 22 }} />
      <div className="grid grid-4 kpis">
        {[1, 2, 3, 4].map((n) => <div key={n} className="skeleton" style={{ height: 150 }} />)}
      </div>
      <div className="skeleton" style={{ height: 320 }} />
    </>
  );
}

export default function PageTableauDeBordEleve() {
  const t = textesTableau[useLangue()];
  const [tableau, setTableau] = useState<TableauDeBord | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [essai, setEssai] = useState(0);

  useEffect(() => {
    let actif = true;
    setErreur(null);
    lireTableauDeBord().then(
      (donnees) => actif && setTableau(donnees),
      (e: Error) => actif && setErreur(e.message),
    );
    return () => {
      actif = false;
    };
  }, [essai]);

  if (erreur) {
    return (
      <div className="card empty-state" role="alert">
        <span className="art"><CloudOff size={38} aria-hidden="true" /></span>
        <h2>{t.erreur}</h2>
        <p>{erreur}</p>
        <button className="btn btn-primary" type="button" onClick={() => setEssai(essai + 1)}>{t.reessayer}</button>
      </div>
    );
  }
  if (!tableau) return <Squelette texte={t.chargement} />;

  const { classe, indicateurs, matieres, nouveautes, enCours } = tableau;
  const kpis = [
    { icone: Video, couleur: 'ic-blue', valeur: indicateurs.leconsRegardees, nom: t.indicateurs.regardees },
    { icone: Clock, couleur: 'ic-green', valeur: formaterTemps(indicateurs.tempsVisionne), nom: t.indicateurs.temps },
    { icone: Bookmark, couleur: 'ic-amber', valeur: indicateurs.plusTard, nom: t.indicateurs.plusTard },
    { icone: Target, couleur: 'ic-violet', valeur: `${indicateurs.semaine} / ${indicateurs.objectif}`, nom: t.indicateurs.objectif },
  ];
  // Les trois matières les plus avancées, comme sur la maquette.
  const suivies = matieres.filter((m) => m.total > 0).sort((a, b) => b.terminees / b.total - a.terminees / a.total).slice(0, 3);

  return (
    <>
      <BanniereEleve {...tableau} />

      <div className="grid grid-4 kpis">
        {kpis.map(({ icone: Icone, couleur, valeur, nom }) => (
          <div key={nom} className="card kpi">
            <span className={`ic ${couleur}`}><Icone size={20} aria-hidden="true" /></span>
            <span className="value">{valeur}</span>
            <span className="label-k">{nom}</span>
          </div>
        ))}
      </div>

      <section>
        <div className="titre-section">
          <h2>{t.mesMatieres}</h2>
          <Link to={`/eleve/classes/${classe.id}/matieres`}>{t.toutesMatieres}</Link>
        </div>
        <div className="chips">
          {matieres.map(({ id, nom, symbole, couleur }) => (
            <Link key={id} className="chip" to={`/eleve/matieres/${id}/chapitres`}>
              <span className="symbole" style={{ color: couleur, background: `color-mix(in srgb, ${couleur} 13%, white)` }} aria-hidden="true">
                {symbole}
              </span>
              {nom}
            </Link>
          ))}
        </div>
      </section>

      <div className="split colonnes-tableau">
        <section>
          <div className="titre-section">
            <h2>{t.nouveautes}</h2>
            <Link to="/eleve/exploration">{t.toutVoir}</Link>
          </div>
          {nouveautes.length ? (
            <div className="grid grid-2">{nouveautes.map((lecon) => <CarteLecon key={lecon.id} lecon={lecon} />)}</div>
          ) : (
            <p className="card card-body muted">{t.aucuneNouveaute}</p>
          )}
        </section>

        <div className="col gap-4">
          <section className="card">
            <div className="card-header">
              <h3>{t.continuer}</h3>
              <Link className="small" to="/eleve/ma-liste">{t.historique}</Link>
            </div>
            <div style={{ padding: 8 }}>
              {enCours.map(({ lecon, progression }) => <CarteLecon key={lecon.id} lecon={lecon} ligne progression={progression} />)}
              {!enCours.length && <p className="small muted" style={{ padding: 12 }}>{t.rienEnCours}</p>}
            </div>
          </section>

          <section className="card card-body col gap-3">
            <h3>{t.progression}</h3>
            {suivies.map(({ id, nom, couleur, terminees, total }) => (
              <div key={id}>
                <div className="flex between small mb-2"><strong>{nom}</strong><span className="muted">{terminees} / {total}</span></div>
                <div className="progress" role="progressbar" aria-label={nom} aria-valuenow={terminees} aria-valuemin={0} aria-valuemax={total}>
                  <span style={{ width: `${(100 * terminees) / total}%`, background: couleur }} />
                </div>
              </div>
            ))}
            {!suivies.length && <p className="small muted">{t.aucuneProgression}</p>}
            <Link className="btn btn-soft btn-block" to="/eleve/profil">{t.detail}</Link>
          </section>
        </div>
      </div>
    </>
  );
}
