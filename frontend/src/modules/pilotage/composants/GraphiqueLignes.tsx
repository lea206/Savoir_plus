// Courbes sur un axe commun, avec survol (souris, doigt ou clavier) et tableau des valeurs.
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { nombre } from '../utils';

type Props = {
  titre: string;
  libelles: string[];
  series: { nom: string; valeurs: number[] }[];
};

const HAUT = 12;
const BAS = 212;
const GAUCHE = 40;
const couleur = (i: number) => `var(--serie-${i + 1})`;

/** Maximum « rond » d'un axe de 4 graduations entières. */
function plafond(max: number) {
  const pas = Math.max(1, max / 4);
  const puissance = 10 ** Math.floor(Math.log10(pas));
  const rond = [1, 2, 5, 10].map((n) => n * puissance).find((n) => n >= pas)!;
  return rond * 4;
}

export default function GraphiqueLignes({ titre, libelles, series }: Props) {
  const degrade = useId();
  const cadre = useRef<HTMLDivElement>(null);
  const [largeur, setLargeur] = useState(640);
  const [survol, setSurvol] = useState<number | null>(null);

  useEffect(() => {
    const observateur = new ResizeObserver(([entree]) => setLargeur(Math.max(240, entree.contentRect.width)));
    if (cadre.current) observateur.observe(cadre.current);
    return () => observateur.disconnect();
  }, []);

  const dernier = Math.max(1, libelles.length - 1);
  const droite = largeur - 12;
  const max = plafond(Math.max(0, ...series.flatMap((s) => s.valeurs)));
  const x = (i: number) => GAUCHE + (i / dernier) * (droite - GAUCHE);
  const y = (v: number) => BAS - (v / max) * (BAS - HAUT);
  // Un libellé tous les 56 px au plus, pour éviter qu'ils se chevauchent.
  const pas = Math.max(1, Math.ceil(libelles.length / Math.max(1, Math.floor((droite - GAUCHE) / 56))));

  const viser = (e: PointerEvent<SVGSVGElement>) => {
    const position = e.clientX - e.currentTarget.getBoundingClientRect().left;
    setSurvol(Math.min(libelles.length - 1, Math.max(0, Math.round(((position - GAUCHE) / (droite - GAUCHE)) * dernier))));
  };
  const clavier = (e: KeyboardEvent) => {
    const sens = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!sens) return;
    e.preventDefault();
    setSurvol((i) => Math.min(libelles.length - 1, Math.max(0, (i ?? (sens > 0 ? -1 : libelles.length)) + sens)));
  };

  return (
    <div>
      <div className="pil-graphe" ref={cadre}>
        <svg
          viewBox={`0 0 ${largeur} 240`}
          role="img"
          aria-label={`${titre}. Les valeurs sont dans le tableau qui suit.`}
          tabIndex={0}
          onPointerMove={viser}
          onPointerDown={viser}
          onPointerLeave={() => setSurvol(null)}
          onBlur={() => setSurvol(null)}
          onKeyDown={clavier}
        >
          {[0, 1, 2, 3, 4].map((n) => (
            <g key={n}>
              <line className="grille" x1={GAUCHE} x2={droite} y1={y((max / 4) * n)} y2={y((max / 4) * n)} />
              <text x={GAUCHE - 8} y={y((max / 4) * n) + 4} textAnchor="end">{nombre((max / 4) * n)}</text>
            </g>
          ))}
          {libelles.map((l, i) =>
            (dernier - i) % pas === 0 && (libelles.length === 1 || x(i) >= GAUCHE) ? (
              <text key={i} x={x(i)} y={234} textAnchor={i === dernier ? 'end' : 'middle'}>{l}</text>
            ) : null,
          )}
          {survol !== null && <line className="repere" x1={x(survol)} x2={x(survol)} y1={HAUT} y2={BAS} />}
          <defs>
            <linearGradient id={degrade} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--serie-1)" stopOpacity="0.2" />
              <stop offset="1" stopColor="var(--serie-1)" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <polygon
            fill={`url(#${degrade})`}
            points={`${GAUCHE},${BAS} ${series[0].valeurs.map((v, i) => `${x(i)},${y(v)}`).join(' ')} ${x(libelles.length - 1)},${BAS}`}
          />
          {series.map((s, n) => (
            <g key={s.nom}>
              <polyline className="trait" style={{ stroke: couleur(n) }} strokeDasharray={n ? '5 5' : undefined} points={s.valeurs.map((v, i) => `${x(i)},${y(v)}`).join(' ')} />
              {survol !== null && <circle className="point" r={5} cx={x(survol)} cy={y(s.valeurs[survol])} style={{ fill: couleur(n) }} />}
            </g>
          ))}
        </svg>
        {survol !== null && (
          <div
            className="pil-bulle"
            role="status"
            style={x(survol) > largeur / 2 ? { right: largeur - x(survol) + 12 } : { left: x(survol) + 12 }}
          >
            <strong>{libelles[survol]}</strong>
            {series.map((s, n) => (
              <div key={s.nom}><i style={{ background: couleur(n) }} />{s.nom} : {nombre(s.valeurs[survol])}</div>
            ))}
          </div>
        )}
      </div>
      <div className="pil-legende mt-2">
        {series.map((s, n) => <span key={s.nom}><i style={{ background: couleur(n) }} />{s.nom}</span>)}
      </div>
      <details className="pil-table">
        <summary>Voir les valeurs</summary>
        <div className="table-wrap mt-2">
          <table className="table">
            <thead><tr><th>Date</th>{series.map((s) => <th className="num" key={s.nom}>{s.nom}</th>)}</tr></thead>
            <tbody>
              {libelles.map((l, i) => (
                <tr key={i}><td>{l}</td>{series.map((s) => <td className="num" key={s.nom}>{nombre(s.valeurs[i])}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
