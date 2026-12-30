// Logo Savoir+ avec son nom. clair : version blanche pour les fonds sombres.
import { Link } from 'react-router-dom';

type Props = { vers: string; clair?: boolean };

export default function Logo({ vers, clair = false }: Props) {
  return (
    <Link className={`logo${clair ? ' logo-light' : ''}`} to={vers} aria-label="Savoir+, accueil">
      <img src="/icones/logo-savoirplus.svg" alt="" width={36} height={36} />
      <span>Savoir<span className="plus">+</span></span>
    </Link>
  );
}
