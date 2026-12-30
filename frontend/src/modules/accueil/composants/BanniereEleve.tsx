// Bannière du tableau de bord : salutation, objectif de la semaine et leçon à reprendre.
import { Compass, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { region, useLangue } from '@/src/socle/langue/langue';
import { useSession } from '@/src/socle/session/session';
import { textesTableau } from '../textesTableau';
import type { TableauDeBord } from '../types';

export default function BanniereEleve({ classe, indicateurs, enCours }: TableauDeBord) {
  const langue = useLangue();
  const t = textesTableau[langue];
  const prenom = useSession()?.utilisateur.prenom ?? '';
  const reprise = enCours[0];
  const date = new Date().toLocaleDateString(region(langue), {
    weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Douala',
  });

  return (
    <section className="banner">
      <div className="bg" style={{ backgroundImage: "url('/images/bg-classe.jpg')" }} />
      <div className="overlay" />
      <div className="inner banniere-eleve">
        <div className="col gap-3 grow">
          <span className="small" style={{ color: '#BFDBFE' }}>
            {date.charAt(0).toUpperCase() + date.slice(1)} · {classe.nom} · {classe.systeme}
          </span>
          <h1>{t.bonjour(prenom)}</h1>
          <p>{t.semaine(indicateurs.semaine, indicateurs.objectif)}</p>
          <div className="flex gap-2 wrap mt-2">
            {reprise ? (
              <Link className="btn btn-white" to={`/eleve/lecons/${reprise.lecon.id}/lecture`}>
                <Play size={16} fill="currentColor" aria-hidden="true" /> {t.reprendre}
              </Link>
            ) : (
              <Link className="btn btn-white" to="/eleve/exploration"><Compass size={18} aria-hidden="true" /> {t.explorer}</Link>
            )}
            <Link className="btn btn-outline-white" to={`/eleve/classes/${classe.id}/matieres`}>{t.mesMatieres}</Link>
          </div>
        </div>
        {reprise && (
          <div className="hero-card reprise">
            <span className="xsmall muted">{t.enCours}</span>
            <h3>{reprise.lecon.titre}</h3>
            <span className="xsmall muted">{reprise.lecon.matiere.nom} · {reprise.lecon.chapitre}</span>
            <div className="progress mt-3"><span style={{ width: `${reprise.progression}%` }} /></div>
            <div className="flex between xsmall muted mt-2">
              <span>{reprise.progression} %</span>
              <span>{t.restantes(Math.ceil((reprise.lecon.duree - reprise.position) / 60))}</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
