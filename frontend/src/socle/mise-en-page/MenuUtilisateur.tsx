// Avatar et menu déroulant de l'utilisateur connecté.
import { ChevronDown, LogOut } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { fermerSession, useSession } from '../session/session';
import { useLangue } from '../langue/langue';
import { titreDans, type Lien } from './liens';

export default function MenuUtilisateur({ liens }: { liens: Lien[] }) {
  const session = useSession();
  const langue = useLangue();
  const [ouvert, setOuvert] = useState(false);
  const zone = useRef<HTMLDivElement>(null);

  // Le menu se ferme avec Échap ou un clic à l'extérieur.
  useEffect(() => {
    if (!ouvert) return;
    const clic = (e: MouseEvent) => {
      if (!zone.current?.contains(e.target as Node)) setOuvert(false);
    };
    const touche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOuvert(false);
    };
    document.addEventListener('mousedown', clic);
    document.addEventListener('keydown', touche);
    return () => {
      document.removeEventListener('mousedown', clic);
      document.removeEventListener('keydown', touche);
    };
  }, [ouvert]);

  if (!session) return null;
  const { nom, prenom, courriel, role, classe } = session.utilisateur;
  const admin = role === 'ADMIN';

  return (
    <div className={`dropdown${ouvert ? ' open' : ''}`} ref={zone}>
      <button
        className="user-chip"
        type="button"
        aria-expanded={ouvert}
        aria-label="Mon compte"
        onClick={() => setOuvert(!ouvert)}
      >
        <span className="avatar avatar-sm" style={admin ? { background: 'var(--navy)' } : undefined}>
          {(prenom.charAt(0) + nom.charAt(0)).toUpperCase()}
        </span>
        <span className="txt col" style={{ textAlign: 'left' }}>
          <span className="name">{prenom} {nom}</span>
          <span className="role">{admin ? 'Administrateur' : classe?.nom}</span>
        </span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      <div className="dropdown-menu">
        <div className="dropdown-head">
          <strong>{prenom} {nom}</strong>
          <div className="xsmall muted">{courriel}</div>
        </div>
        <div className="sep" />
        {liens.map((lien) => (
          <Link key={lien.vers} to={lien.vers} onClick={() => setOuvert(false)}>
            <lien.icone size={18} aria-hidden="true" /> {titreDans(langue, lien)}
          </Link>
        ))}
        <div className="sep" />
        <button className="danger" type="button" onClick={fermerSession}>
          <LogOut size={18} aria-hidden="true" /> {langue === 'en' && !admin ? 'Log out' : 'Se déconnecter'}
        </button>
      </div>
    </div>
  );
}
