// Écran 01 des maquettes : Page d'accueil et présentation
import {
  ArrowRight, Bookmark, Check, CircleCheck, Compass, MessageSquare, Play, Search, ShieldCheck, Sparkles, Wifi,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import CarteLecon from '@/src/socle/composants/CarteLecon';
import { region, useLangue } from '@/src/socle/langue/langue';
import Questions from '../composants/Questions';
import { lireVitrine } from '../api';
import { textes, traduireFormule } from '../textes';
import type { Vitrine } from '../types';
import EtatChargement from '@/src/socle/composants/EtatChargement';

// Même ordre que textes.fonctionnalites.liste.
const icones = [
  { icone: Compass, couleur: 'ic-blue' },
  { icone: Search, couleur: 'ic-violet' },
  { icone: Wifi, couleur: 'ic-green' },
  { icone: Bookmark, couleur: 'ic-amber' },
  { icone: MessageSquare, couleur: 'ic-blue' },
  { icone: ShieldCheck, couleur: 'ic-green' },
];

function EnTeteSection({ etiquette, titre, children }: { etiquette: string; titre: string; children: ReactNode }) {
  return (
    <div className="section-head">
      <span className="eyebrow eyebrow-dark">{etiquette}</span>
      <h2>{titre}</h2>
      <p>{children}</p>
    </div>
  );
}

export default function PageAccueilPublic() {
  const [chargement, setChargement] = useState(true);
  const langue = useLangue();
  const t = textes[langue];
  const nombre = (n: number) => n.toLocaleString(region(langue));
  // La page reste lisible sans l'API : seuls les chiffres, les leçons et les formules en dépendent.
  const [vitrine, setVitrine] = useState<Vitrine | null>(null);
  const [erreur, setErreur] = useState(false);
  useEffect(() => {
  lireVitrine()
    .then(setVitrine, () => setErreur(true))
    .finally(() => setTimeout(() => setChargement(false), 3000));   // test : 3 secondes
  }, []);

  const chiffres = [
    ...[vitrine?.nombreLecons, vitrine?.nombreClasses, vitrine?.nombreSystemes].map((n) => (n === undefined ? '–' : nombre(n))),
    '360p',
  ];

  if (chargement) return <EtatChargement ecranComplet />;

  return (
    <>
      <section className="hero">
        <div className="hero-bg" style={{ backgroundImage: "url('/images/bg-classe.jpg')" }} />
        <div className="hero-overlay" />
        <div className="container inner">
          <div>
            <span className="eyebrow"><Sparkles size={15} aria-hidden="true" /> {t.hero.etiquette}</span>
            <h1>{t.hero.titre[0]}<em>{t.hero.titre[1]}</em>{t.hero.titre[2]}</h1>
            <p className="lead">{t.hero.texte}</p>
            <div className="cta">
              <Link className="btn btn-white btn-lg" to="/inscription">{t.hero.creer} <ArrowRight size={18} aria-hidden="true" /></Link>
              <a className="btn btn-outline-white btn-lg" href="#fonctionnalites"><Play size={16} fill="currentColor" aria-hidden="true" /> {t.hero.decouvrir}</a>
            </div>
            <div className="trust">
              {t.hero.atouts.map((atout) => (
                <span key={atout}><CircleCheck size={18} aria-hidden="true" /> {atout}</span>
              ))}
            </div>
          </div>

          {/* Aperçu décoratif de la reprise d'une leçon */}
          <div className="hero-card" aria-hidden="true">
            <div className="flex items-center between">
              <span className="small muted">{t.apercu.reprendre}</span>
              <span className="badge badge-info">Terminale C</span>
            </div>
            <div className="thumb t-maths mt-4" style={{ height: 170, fontSize: 72 }}>
              <span className="glyph">∫</span>
              <span className="dur">16:20</span>
            </div>
            <h3 className="mt-4" style={{ fontSize: 16 }}>{t.apercu.titre}</h3>
            <p className="small muted mt-1">{t.apercu.details}</p>
            <div className="progress mt-3"><span style={{ width: '62%' }} /></div>
            <div className="flex between xsmall muted mt-2"><span>{t.apercu.regarde}</span><span>{t.apercu.reste}</span></div>
          </div>
        </div>
      </section>

      <div className="container">
        <div className="card stats-band chiffres-accueil">
          {chiffres.map((valeur, i) => (
            <div key={i} className="stat"><strong>{valeur}</strong><span className="small muted">{t.chiffres[i]}</span></div>
          ))}
        </div>
      </div>

      <section className="section" id="fonctionnalites">
        <div className="container">
          <EnTeteSection etiquette={t.fonctionnalites.etiquette} titre={t.fonctionnalites.titre}>{t.fonctionnalites.texte}</EnTeteSection>
          <div className="grid grid-3">
            {icones.map(({ icone: Icone, couleur }, i) => (
              <article key={i} className="card feature">
                <span className={`ic ${couleur}`}><Icone size={22} aria-hidden="true" /></span>
                <h3 style={{ fontSize: 17 }}>{t.fonctionnalites.liste[i].titre}</h3>
                <p className="muted">{t.fonctionnalites.liste[i].texte}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt" id="parcours">
        <div className="container">
          <EnTeteSection etiquette={t.parcours.etiquette} titre={t.parcours.titre}>{t.parcours.texte}</EnTeteSection>
          <ol className="path" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {t.parcours.niveaux.map(({ nom, exemple }, i) => (
              <li key={nom} className="card step">
                <span className="n" aria-hidden="true">{i + 1}</span>
                <strong>{nom}</strong>
                <span className="small muted">{exemple}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {vitrine && vitrine.lecons.length > 0 && (
        <section className="section" id="lecons">
          <div className="container">
            <EnTeteSection etiquette={t.lecons.etiquette} titre={t.lecons.titre}>{t.lecons.texte}</EnTeteSection>
            <div className="grid grid-3">
              {vitrine.lecons.map((lecon) => <CarteLecon key={lecon.id} lecon={lecon} />)}
            </div>
          </div>
        </section>
      )}

      <section className="section section-alt" id="formules">
        <div className="container">
          <EnTeteSection etiquette={t.formules.etiquette} titre={t.formules.titre}>{t.formules.texte}</EnTeteSection>
          {!vitrine && <p className="muted text-center" role="status">{erreur ? t.formules.indisponibles : t.formules.chargement}</p>}
          <div className="grid grid-3">
            {vitrine?.formules.map(({ id, nom, prix, dureeMois, avantages }) => {
              const conseillee = dureeMois === 3;
              return (
                <article key={id} className={`card plan${conseillee ? ' featured' : ''}`}>
                  {conseillee && <span className="ribbon badge badge-info">{t.formules.conseillee}</span>}
                  <h3>{traduireFormule(nom, langue)}</h3>
                  <div className="price">{nombre(prix)} <small>FCFA / {dureeMois > 1 ? `${dureeMois} ${t.formules.plusieursMois}` : t.formules.mois}</small></div>
                  <ul>
                    {avantages.map((avantage) => (
                      <li key={avantage}><Check size={16} aria-hidden="true" /> {traduireFormule(avantage, langue)}</li>
                    ))}
                  </ul>
                  <Link className={`btn btn-block ${conseillee ? 'btn-primary' : 'btn-secondary'}`} style={{ marginTop: 'auto' }} to="/inscription">
                    {t.formules.choisir}
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="container" style={{ maxWidth: 820 }}>
          <EnTeteSection etiquette={t.questions.etiquette} titre={t.questions.titre}>{t.questions.texte}</EnTeteSection>
          <Questions questions={t.questions.liste} />
        </div>
      </section>

      <section style={{ paddingBottom: 88 }}>
        <div className="container">
          <div className="cta-band">
            <div>
              <h2>{t.appel.titre}</h2>
              <p className="mt-2">{t.appel.texte}</p>
            </div>
            <Link className="btn btn-white btn-lg" to="/inscription">{t.hero.creer} <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
