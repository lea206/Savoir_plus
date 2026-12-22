// Mise en page des écrans publics.
// L'en-tête et le pied de page n'apparaissent que sur la page d'accueil :
// dans les maquettes, la connexion et l'inscription occupent tout l'écran.
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import BoutonTheme from './BoutonTheme';
import Logo from './Logo';

// Sections de la page d'accueil : elles doivent porter ces identifiants (id="formules"...).
const sections = [
  { titre: 'Fonctionnalités', ancre: '#fonctionnalites' },
  { titre: 'Comment ça marche', ancre: '#parcours' },
  { titre: 'Formules', ancre: '#formules' },
  { titre: 'Questions', ancre: '#faq' },
];

function EnTete() {
  const [ouvert, setOuvert] = useState(false);
  const liens = sections.map(({ titre, ancre }) => (
    <a key={ancre} href={ancre} onClick={() => setOuvert(false)}>{titre}</a>
  ));

  return (
    <header className="site-header">
      <div className="container inner">
        <Logo vers="/" />
        <nav className="site-nav" aria-label="Navigation du site">{liens}</nav>
        <div className="actions">
          <BoutonTheme />
          <Link className="btn btn-ghost hide-md" to="/connexion">Se connecter</Link>
          <Link className="btn btn-primary" to="/inscription">Créer un compte</Link>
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
      <nav className={`mobile-nav${ouvert ? ' open' : ''}`} id="menu-mobile" aria-label="Menu mobile">
        {liens}
        <Link to="/connexion">Se connecter</Link>
        <Link to="/inscription">Créer un compte</Link>
      </nav>
    </header>
  );
}

function PiedDePage() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="grid grid-3">
          <div className="col gap-3">
            <Logo vers="/" clair />
            <p>Plateforme de streaming éducatif, projet de Programmation Web, ENSP Yaoundé.</p>
          </div>
          <div>
            <h4>Plateforme</h4>
            {sections.map(({ titre, ancre }) => <a key={ancre} href={ancre}>{titre}</a>)}
          </div>
          <div>
            <h4>Compte</h4>
            <Link to="/connexion">Se connecter</Link>
            <Link to="/inscription">Créer un compte</Link>
            <Link to="/mot-de-passe-oublie">Mot de passe oublié</Link>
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
