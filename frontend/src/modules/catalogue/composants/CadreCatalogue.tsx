// Encadre les pages du catalogue sans toucher aux mises en page du socle.
// - Sous /eleve/... : MiseEnPageEleve fournit déjà le menu latéral et le <main> ; on affiche le contenu tel quel.
// - Sous /catalogue/... (accès public) : MiseEnPagePublique n'affiche pas son en-tête hors de « / » ;
//   on ajoute donc ici l'en-tête public (logo, liens, langue, thème, connexion) et un conteneur.
import { Menu, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLangue } from '@/src/socle/langue/langue';
import BoutonLangue from '@/src/socle/mise-en-page/BoutonLangue';
import BoutonTheme from '@/src/socle/mise-en-page/BoutonTheme';
import Logo from '@/src/socle/mise-en-page/Logo';
import { useSession } from '@/src/socle/session/session';
import { usePrefixeCatalogue } from '../navigation';
import { textesCatalogue } from '../textes';

export default function CadreCatalogue({ children }: { children: ReactNode }) {
  const prefixe = usePrefixeCatalogue();
  const { pathname } = useLocation();
  const session = useSession();
  const t = textesCatalogue[useLangue()];
  const [ouvert, setOuvert] = useState(false);

  // Changer de page ferme le menu mobile et remonte en haut de l'écran.
  useEffect(() => {
    setOuvert(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  if (prefixe === '/eleve') {
    return <div className="ct-corps">{children}</div>;
  }

  const versEspace = session?.utilisateur.role === 'ADMIN' ? '/admin' : '/eleve';
  const lienActif = (base: string) => (pathname === base || pathname.startsWith(`${base}/`) ? 'actif' : undefined);

  return (
    <>
      <header className="site-header ct-header-public">
        <div className="container inner">
          <Logo vers={session ? '/eleve' : '/'} />
          <nav className="site-nav" aria-label={t.navigationCatalogue}>
            <Link to="/catalogue/exploration" className={lienActif('/catalogue/exploration')}>{t.explorer}</Link>
            <Link to="/catalogue/systemes" className={lienActif('/catalogue/systemes')}>{t.systemesMenu}</Link>
          </nav>
          <div className="actions">
            <BoutonLangue />
            <BoutonTheme />
            {session ? (
              <Link className="btn btn-primary" to={versEspace}>{t.monEspace}</Link>
            ) : (
              <>
                <Link className="btn btn-ghost hide-md" to="/connexion">{t.connexion}</Link>
                <Link className="btn btn-primary" to="/inscription">{t.inscription}</Link>
              </>
            )}
            <button
              className="btn-icon menu-btn"
              type="button"
              aria-label={t.navigationCatalogue}
              aria-expanded={ouvert}
              aria-controls="menu-mobile-catalogue"
              onClick={() => setOuvert((v) => !v)}
            >
              {ouvert ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>
        </div>
        <nav
          className={`mobile-nav${ouvert ? ' open' : ''}`}
          id="menu-mobile-catalogue"
          aria-label={t.navigationCatalogue}
        >
          <Link to="/catalogue/exploration">{t.explorer}</Link>
          <Link to="/catalogue/systemes">{t.systemesMenu}</Link>
          {session ? (
            <Link to={versEspace}>{t.monEspace}</Link>
          ) : (
            <>
              <Link to="/connexion">{t.connexion}</Link>
              <Link to="/inscription">{t.inscription}</Link>
            </>
          )}
        </nav>
      </header>

      <div className="container ct-conteneur-public">
        <div className="ct-corps">{children}</div>
      </div>

      <footer className="ct-pied-public">
        <span>© 2026 Savoir+ · ENSP Yaoundé</span>
        <Link to="/">{t.explorer} Savoir+</Link>
      </footer>
    </>
  );
}
