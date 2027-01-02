// Cadre commun des écrans 02 à 05 : photo, retour à l'accueil, langue, thème et pied de page.
import { ArrowLeft } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { region, useLangue } from '@/src/socle/langue/langue';
import BoutonLangue from '@/src/socle/mise-en-page/BoutonLangue';
import BoutonTheme from '@/src/socle/mise-en-page/BoutonTheme';
import Logo from '@/src/socle/mise-en-page/Logo';
import { lireChiffres } from '../api';
import type { Chiffres } from '../types';

const textes = {
  fr: { accueil: 'Accueil', lecons: 'leçons vidéo', classes: 'classes', systemes: 'deux systèmes' },
  en: { accueil: 'Home', lecons: 'video lessons', classes: 'classes', systemes: 'two systems' },
};

const fond = { backgroundImage: "url('/images/bg-bibliotheque.jpg')" };

export default function CadreAuth({ citation, children }: { citation: string; children: ReactNode }) {
  const langue = useLangue();
  const t = textes[langue];
  // Sans réponse du serveur, le formulaire reste utilisable : seuls les chiffres manquent.
  const [chiffres, setChiffres] = useState<Chiffres | null>(null);
  useEffect(() => {
    lireChiffres().then(setChiffres, () => undefined);
  }, []);
  const nombre = (n?: number) => n?.toLocaleString(region(langue)) ?? '–';

  return (
    <div className="auth">
      <aside className="auth-visual">
        <div className="bg" style={fond} />
        <div className="overlay" />
        <Logo vers="/" clair />
        <div>
          <blockquote>{citation}</blockquote>
          <div className="facts">
            <div><strong>{nombre(chiffres?.nombreLecons)}</strong><span>{t.lecons}</span></div>
            <div><strong>{nombre(chiffres?.nombreClasses)}</strong><span>{t.classes}</span></div>
            <div><strong>FR · EN</strong><span>{t.systemes}</span></div>
          </div>
        </div>
      </aside>

      <div className="auth-panel">
        <div className="auth-mobile-hero">
          <div className="bg" style={fond} />
          <div className="overlay" />
          <Logo vers="/" clair />
        </div>
        <div className="top">
          <Link className="btn btn-ghost" to="/"><ArrowLeft size={16} aria-hidden="true" /> {t.accueil}</Link>
          <div className="flex gap-2">
            <BoutonLangue />
            <BoutonTheme />
          </div>
        </div>
        {children}
        <p className="xsmall muted text-center">© 2026 Savoir+ · ENSP Yaoundé</p>
      </div>
    </div>
  );
}
