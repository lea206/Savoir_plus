// Barre des 5 étapes du parcours (système → cycle/classe → matière → chapitre → leçons).
// Les étapes déjà franchies portent une coche et un lien pour revenir facilement en arrière.
import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLangue } from '@/src/socle/langue/langue';
import { lienChapitres, usePrefixeCatalogue } from '../navigation';
import { textesCatalogue } from '../textes';

type Props = {
  /** Étape en cours (1 à 5), ou 0 sur l'écran d'exploration où aucune étape n'est en cours. */
  etape: number;
  systemeId?: number;
  classeId?: number;
  matiereId?: number;
};

export default function EtapesCatalogue({ etape, systemeId, classeId, matiereId }: Props) {
  const prefixe = usePrefixeCatalogue();
  const t = textesCatalogue[useLangue()];

  const lienEtape = (numero: number): string | undefined => {
    switch (numero) {
      case 1:
        return `${prefixe}/systemes`;
      case 2:
        return systemeId ? `${prefixe}/systemes/${systemeId}/classes` : undefined;
      case 3:
        return classeId ? `${prefixe}/classes/${classeId}/matieres` : undefined;
      case 4:
        return matiereId ? lienChapitres(prefixe, matiereId, classeId) : undefined;
      default:
        return undefined;
    }
  };

  return (
    <ol className="stepper ct-stepper" aria-label={t.parcoursEtapes}>
      {t.etapes.map((label, index) => {
        const numero = index + 1;
        const faite = etape > 0 && numero < etape;
        const courante = numero === etape;
        const lien = faite ? lienEtape(numero) : undefined;
        return (
          <li
            key={label}
            className={courante ? 'current' : faite ? 'done' : undefined}
            aria-current={courante ? 'step' : undefined}
          >
            <span className="num" aria-hidden="true">
              {faite ? <Check size={14} /> : numero}
            </span>
            {lien ? (
              <Link className="txt" to={lien}>{label}</Link>
            ) : (
              <span className="txt">{label}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
