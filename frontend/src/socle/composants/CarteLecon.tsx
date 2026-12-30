// Carte d'une leçon : accueil, catalogue, recherche et ma liste.
// <CarteLecon lecon={lecon} /> ou <CarteLecon lecon={lecon} ligne /> pour la version en ligne.
import { Eye, Lock, Play } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { adresseMiniature } from '../api/client';
import { region, useLangue, type Langue } from '../langue/langue';

export type LeconResume = {
  id: number;
  titre: string;
  chapitre: string;
  /** couleur : code hexadécimal de la table matiere, par exemple #2563EB. */
  matiere: { nom: string; symbole?: string; couleur?: string };
  enseignant?: string;
  /** Durée de la vidéo en secondes. */
  duree: number;
  nombreVues: number;
  /** Date ISO, par exemple 2026-12-16. */
  datePublication?: string;
  reserveeAbonnes: boolean;
  miniature?: string;
};

type Props = {
  lecon: LeconResume;
  ligne?: boolean;
  /** Avancement de 0 à 100 ; la barre n'apparaît que s'il est donné. */
  progression?: number;
};

function formaterDuree(secondes: number) {
  const s = Math.max(0, Math.round(secondes));
  const deux = (n: number) => String(n).padStart(2, '0');
  const heures = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  return heures ? `${heures}:${deux(minutes)}:${deux(s % 60)}` : `${minutes}:${deux(s % 60)}`;
}

const textes = {
  fr: { vue: 'vue', vues: 'vues', abonnes: 'Abonnés', reservee: 'Réservée aux abonnés', gratuite: 'Gratuite', avancement: 'Avancement' },
  en: { vue: 'view', vues: 'views', abonnes: 'Subscribers', reservee: 'Subscribers only', gratuite: 'Free', avancement: 'Progress' },
};

const formaterDate = (iso: string, langue: Langue) =>
  new Date(iso).toLocaleDateString(region(langue), { day: 'numeric', month: 'short', timeZone: 'Africa/Douala' });

export default function CarteLecon({ lecon, ligne = false, progression }: Props) {
  const { matiere } = lecon;
  const langue = useLangue();
  const t = textes[langue];
  const vues = `${lecon.nombreVues.toLocaleString(region(langue))} ${lecon.nombreVues > 1 ? t.vues : t.vue}`;

  // Miniature absente du serveur : on affiche le symbole de la matière.
  const [miniatureAbsente, setMiniatureAbsente] = useState(false);
  const couleurs: CSSProperties | undefined = matiere.couleur
    ? { color: matiere.couleur, background: `color-mix(in srgb, ${matiere.couleur} 13%, white)` }
    : undefined;

  const vignette = (
    <div className="thumb t-info" style={couleurs}>
      {lecon.miniature && !miniatureAbsente ? (
        <img
          src={adresseMiniature(lecon.miniature)}
          alt=""
          loading="lazy"
          onError={() => setMiniatureAbsente(true)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : (
        <span className="glyph" aria-hidden="true">{matiere.symbole || matiere.nom.slice(0, 2)}</span>
      )}
      {lecon.reserveeAbonnes && (
        <span className="lock badge badge-premium" title={t.reservee}>
          <Lock size={12} aria-hidden="true" /> <span className="t">{t.abonnes}</span>
        </span>
      )}
      <span className="dur">{formaterDuree(lecon.duree)}</span>
      {!ligne && <span className="play"><Play size={18} fill="currentColor" aria-hidden="true" /></span>}
    </div>
  );

  const barre = progression !== undefined && (
    <div
      className="progress thin mt-2"
      role="progressbar"
      aria-label={t.avancement}
      aria-valuenow={progression}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: `${progression}%` }} />
    </div>
  );

  if (ligne) {
    return (
      <Link className="lesson-row" to={`/eleve/lecons/${lecon.id}`}>
        {vignette}
        <div className="grow">
          <h4>{lecon.titre}</h4>
          <span className="xsmall muted">{matiere.nom} · {lecon.chapitre}</span>
          {barre}
        </div>
      </Link>
    );
  }

  return (
    <Link className="card card-link lesson-card" to={`/eleve/lecons/${lecon.id}`}>
      {vignette}
      <div className="body">
        <span className="xsmall muted">{matiere.nom} · {lecon.chapitre}</span>
        <h4>{lecon.titre}</h4>
        <div className="meta">
          <Eye size={14} aria-hidden="true" /> {vues}
          {lecon.datePublication && ` · ${formaterDate(lecon.datePublication, langue)}`}
        </div>
        {barre}
        <div className="foot">
          <span className="small muted">{lecon.enseignant}</span>
          {lecon.reserveeAbonnes ? (
            <span className="badge badge-premium">{t.abonnes}</span>
          ) : (
            <span className="badge badge-success">{t.gratuite}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
