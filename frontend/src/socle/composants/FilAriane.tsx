// Fil d'Ariane. Le dernier élément est la page actuelle, sans lien.
// <FilAriane elements={[{ titre: 'Explorer', lien: '/eleve/exploration' }, { titre: 'Mathématiques' }]} />
import { ChevronRight } from 'lucide-react';
import { Fragment } from 'react';
import { Link } from 'react-router-dom';

type Props = { elements: { titre: string; lien?: string }[] };

export default function FilAriane({ elements }: Props) {
  return (
    <nav className="breadcrumb" aria-label="Fil d'Ariane">
      {elements.map(({ titre, lien }, i) => (
        <Fragment key={i}>
          {i > 0 && <ChevronRight size={14} aria-hidden="true" />}
          {lien ? (
            <Link to={lien}>{titre}</Link>
          ) : (
            <span className="current" aria-current="page">{titre}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
