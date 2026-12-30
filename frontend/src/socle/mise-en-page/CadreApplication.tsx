// Cadre commun aux espaces élève et administrateur : menu latéral, barre du haut, contenu.
// Sur téléphone et tablette, le menu latéral devient un tiroir.
import { Menu, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useLangue } from '../langue/langue';
import BoutonLangue from './BoutonLangue';
import BoutonTheme from './BoutonTheme';
import { estActif, titreDans, type GroupeLiens, type Lien } from './liens';
import Logo from './Logo';
import MenuUtilisateur from './MenuUtilisateur';

type Props = {
  accueil: string;
  nomMenu: string;
  groupes: GroupeLiens[];
  liensCompte: Lien[];
  sombre?: boolean;
  /** Affiche le bouton FR / EN. */
  choixLangue?: boolean;
  /** Contenu à gauche de la barre du haut : recherche ou fil d'Ariane. */
  enTete: ReactNode;
  /** Liens de la barre du bas sur téléphone. */
  liensBas?: Lien[];
};

export default function CadreApplication({ accueil, nomMenu, groupes, liensCompte, sombre, choixLangue, enTete, liensBas }: Props) {
  const { pathname } = useLocation();
  const langue = useLangue();
  const [menuOuvert, setMenuOuvert] = useState(false);

  // Changer de page ferme le tiroir et remonte en haut.
  useEffect(() => {
    setMenuOuvert(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle('sidebar-open', menuOuvert);
    return () => document.body.classList.remove('sidebar-open');
  }, [menuOuvert]);

  return (
    <div className={liensBas ? 'has-bottom-nav' : undefined}>
      <a className="lien-contenu" href="#contenu">Aller au contenu</a>
      <div className="app">
        <aside className={`sidebar${sombre ? ' sidebar-admin' : ''}`} aria-label={nomMenu}>
          <div className="brand">
            <Logo vers={accueil} clair={sombre} />
            <button
              className="btn-icon menu-btn"
              type="button"
              aria-label="Fermer le menu"
              style={sombre ? { color: '#fff' } : undefined}
              onClick={() => setMenuOuvert(false)}
            >
              <X size={20} />
            </button>
          </div>
          {groupes.map((groupe) => (
            <nav className="nav-group" key={groupe.titre} aria-label={titreDans(langue, groupe)}>
              <div className="nav-title">{titreDans(langue, groupe)}</div>
              {groupe.liens.map((lien) => {
                const actif = estActif(lien, pathname);
                return (
                  <Link
                    key={lien.vers}
                    className={`nav-link${actif ? ' active' : ''}`}
                    to={lien.vers}
                    aria-current={actif ? 'page' : undefined}
                  >
                    <lien.icone size={20} aria-hidden="true" /> {titreDans(langue, lien)}
                  </Link>
                );
              })}
            </nav>
          ))}
        </aside>
        <div className="sidebar-backdrop" onClick={() => setMenuOuvert(false)} />

        <div className="main">
          <header className="topbar">
            <button
              className="btn-icon menu-btn"
              type="button"
              aria-label="Ouvrir le menu"
              aria-expanded={menuOuvert}
              onClick={() => setMenuOuvert(true)}
            >
              <Menu size={22} />
            </button>
            <Link className="topbar-brand" to={accueil} aria-label="Savoir+, accueil">
              <img src="/icones/logo-savoirplus.svg" alt="" width={32} height={32} />
            </Link>
            {enTete}
            <div className="right">
              {choixLangue && <BoutonLangue />}
              <BoutonTheme />
              <MenuUtilisateur liens={liensCompte} />
            </div>
          </header>
          <main className="content" id="contenu">
            <Outlet />
          </main>
        </div>
      </div>

      {liensBas && (
        <nav className="bottom-nav" aria-label="Navigation principale">
          {liensBas.map((lien) => {
            const actif = estActif(lien, pathname);
            return (
              <Link
                key={lien.vers}
                className={actif ? 'active' : undefined}
                to={lien.vers}
                aria-current={actif ? 'page' : undefined}
              >
                <lien.icone size={22} aria-hidden="true" /> {titreDans(langue, lien)}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
