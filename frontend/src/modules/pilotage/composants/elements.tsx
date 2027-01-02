// Petits éléments partagés par les écrans 22, 23 et 35.
import type { CSSProperties, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { Part, Periode } from '../types';
import { nombre } from '../utils';

export function Indicateur({ icone: Icone, teinte, valeur, libelle, detail }: {
  icone: LucideIcon;
  teinte: 'blue' | 'green' | 'amber' | 'red' | 'violet';
  valeur: string;
  libelle: string;
  detail?: ReactNode;
}) {
  return (
    <div className="card kpi">
      <div className="top">
        <span className={`ic ic-${teinte}`}><Icone size={20} aria-hidden="true" /></span>
        {detail && <span className="xsmall muted">{detail}</span>}
      </div>
      <div className="value">{valeur}</div>
      <div className="label-k">{libelle}</div>
    </div>
  );
}

const PERIODES: Record<Periode, string> = { 7: '7 jours', 14: '14 jours', 30: '30 jours', 365: '12 mois' };

export function ChoixPeriode({ valeurs, choisie, changer }: {
  valeurs: Periode[];
  choisie: Periode;
  changer: (p: Periode) => void;
}) {
  return (
    <div className="segmented" role="group" aria-label="Période">
      {valeurs.map((p) => (
        <button key={p} type="button" className={p === choisie ? 'active' : ''} aria-pressed={p === choisie} onClick={() => changer(p)}>
          {PERIODES[p]}
        </button>
      ))}
    </div>
  );
}

/** Barres horizontales. Avec pourcent, la valeur affichée est la part du total. */
export function Barres({ parts, pourcent = false }: { parts: Part[]; pourcent?: boolean }) {
  if (parts.length === 0) return <p className="small muted">Pas encore de données.</p>;
  const total = parts.reduce((somme, p) => somme + p.valeur, 0) || 1;
  const reference = pourcent ? total : Math.max(1, ...parts.map((p) => p.valeur));
  return (
    <div className="pil-barres">
      {parts.map((p) => (
        <div key={p.nom} title={`${p.nom} : ${nombre(p.valeur)}`}>
          <div className="ligne">
            <span>{p.nom}</span>
            <strong className="mono">{pourcent ? `${Math.round((100 * p.valeur) / total)} %` : nombre(p.valeur)}</strong>
          </div>
          <div className="progress thin"><span style={{ width: `${(100 * p.valeur) / reference}%` }} /></div>
        </div>
      ))}
    </div>
  );
}

export function Vignette({ symbole, matiere, couleur }: { symbole: string | null; matiere: string; couleur: string | null }) {
  const style: CSSProperties | undefined = couleur
    ? { color: couleur, background: `color-mix(in srgb, ${couleur} 13%, white)` }
    : undefined;
  return <span className="thumb t-info pil-vignette" style={style} aria-hidden="true">{symbole || matiere.slice(0, 2)}</span>;
}

const COULEURS = ['var(--part-1)', 'var(--part-2)', 'var(--part-3)'];

/** Anneau des maquettes, pour 2 ou 3 parts d'un total. */
export function Anneau({ parts, centre }: { parts: Part[]; centre?: string }) {
  const total = parts.reduce((somme, p) => somme + p.valeur, 0);
  if (!total) return <p className="small muted">Pas encore de données.</p>;
  const visibles = parts.filter((p) => p.valeur > 0);
  const tour = 2 * Math.PI * 50;
  const espace = visibles.length > 1 ? 2 : 0;
  let debut = 0;
  const pourcent = (v: number) => Math.round((100 * v) / total);
  return (
    <div className="pil-anneau">
      <svg viewBox="0 0 136 136" role="img" aria-label={parts.map((p) => `${p.nom} : ${pourcent(p.valeur)} %`).join(', ')}>
        {visibles.map((p) => {
          const longueur = (p.valeur / total) * tour;
          const arc = (
            <circle
              key={p.nom}
              cx="68"
              cy="68"
              r="50"
              fill="none"
              strokeWidth="24"
              style={{ stroke: COULEURS[parts.indexOf(p) % 3] }}
              strokeDasharray={`${Math.max(1, longueur - espace)} ${tour}`}
              strokeDashoffset={-debut}
              transform="rotate(-90 68 68)"
            >
              <title>{`${p.nom} : ${nombre(p.valeur)} (${pourcent(p.valeur)} %)`}</title>
            </circle>
          );
          debut += longueur;
          return arc;
        })}
        {centre && (
          <>
            <text className="total" x="68" y="72" textAnchor="middle">{nombre(total)}</text>
            <text className="unite" x="68" y="88" textAnchor="middle">{centre}</text>
          </>
        )}
      </svg>
      <div className="pil-legende col gap-2">
        {parts.map((p, i) => (
          <span key={p.nom}><i style={{ background: COULEURS[i % 3] }} />{p.nom} · {nombre(p.valeur)} ({pourcent(p.valeur)} %)</span>
        ))}
      </div>
    </div>
  );
}

/** Colonnes des maquettes : la plus haute en premier, mise en avant. */
export function Colonnes({ parts }: { parts: Part[] }) {
  if (parts.length === 0) return <p className="small muted">Pas encore de données.</p>;
  const max = Math.max(1, ...parts.map((p) => p.valeur));
  return (
    <div className="pil-colonnes">
      {parts.map((p) => (
        <div key={p.nom} title={`${p.nom} : ${nombre(p.valeur)}`}>
          <strong className="mono">{nombre(p.valeur)}</strong>
          <i style={{ height: `${(75 * p.valeur) / max}%` }} />
          <span>{p.nom}</span>
        </div>
      ))}
    </div>
  );
}
