// Mise en page des écrans publics.
// L'en-tête et le pied de page n'apparaissent que sur la page d'accueil :
// dans les maquettes, la connexion et l'inscription occupent tout l'écran.
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useLangue } from '../langue/langue';
import BoutonLangue from './BoutonLangue';
import BoutonTheme from './BoutonTheme';
import Logo from './Logo';

// Sections de la page d'accueil : elles doivent porter ces identifiants (id="formules"...).
const ancres = ['#fonctionnalites', '#parcours', '#formules', '#faq'];

const textes = {
  fr: {
    sections: ['Fonctionnalités', 'Comment ça marche', 'Formules', 'Questions'],
    connexion: 'Se connecter',
    inscription: 'Créer un compte',
    oubli: 'Mot de passe oublié',
    navigation: 'Navigation du site',
    menu: 'Menu mobile',
    description: 'Plateforme de streaming éducatif, projet de Programmation Web, ENSP Yaoundé.',
    plateforme: 'Plateforme',
    compte: 'Compte',
  },
  en: {
    sections: ['Features', 'How it works', 'Plans', 'Questions'],
    connexion: 'Log in',
    inscription: 'Create an account',
    oubli: 'Forgot password',
    navigation: 'Site navigation',
    menu: 'Mobile menu',
    description: 'Educational streaming platform, a Web Programming project, ENSP Yaoundé.',
    plateforme: 'Platform',
    compte: 'Account',
  },
};

function EnTete() {
  const t = textes[useLangue()];
  const [ouvert, setOuvert] = useState(false);
  const liens = ancres.map((ancre, i) => (
    <a key={ancre} href={ancre} onClick={() => setOuvert(false)}>{t.sections[i]}</a>
  ));

  return (
    <header className="site-header">
      <div className="container inner">
        <Logo vers="/" />
        <nav className="site-nav" aria-label={t.navigation}>{liens}</nav>
        <div className="actions">
          <BoutonLangue />
          <BoutonTheme />
          <Link className="btn btn-ghost hide-md" to="/connexion">{t.connexion}</Link>
          <Link className="btn btn-primary" to="/inscription">{t.inscription}</Link>
          <button
            className="btn-icon menu-btn"
            type="button"
            aria-label="Menu"
            aria-expanded={ouvert}
            aria-controls="menu-mobile"
            onClick={() => setOuvert(!ouvert)}
          >
            {ouvert ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      <nav className={`mobile-nav${ouvert ? ' open' : ''}`} id="menu-mobile" aria-label={t.menu}>
        {liens}
        <Link to="/connexion">{t.connexion}</Link>
        <Link to="/inscription">{t.inscription}</Link>
      </nav>
    </header>
  );
}

function PiedDePage() {
  const t = textes[useLangue()];
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="grid grid-3">
          <div className="col gap-3">
            <Logo vers="/" clair />
            <p>{t.description}</p>
          </div>
          <div>
            <h4>{t.plateforme}</h4>
            {ancres.map((ancre, i) => <a key={ancre} href={ancre}>{t.sections[i]}</a>)}
          </div>
          <div>
            <h4>{t.compte}</h4>
            <Link to="/connexion">{t.connexion}</Link>
            <Link to="/inscription">{t.inscription}</Link>
            <Link to="/mot-de-passe-oublie">{t.oubli}</Link>
          </div>
        </div>
        <div className="bottom"><span>© 2026 Savoir+ · ENSP Yaoundé</span></div>
      </div>
    </footer>
  );
}

export default function MiseEnPagePublique() {
  const accueil = useLocation().pathname === '/';
  return (
    <>
      {accueil && <EnTete />}
      <main id="contenu"><Outlet /></main>
      {accueil && <PiedDePage />}
    </>
  );
}
