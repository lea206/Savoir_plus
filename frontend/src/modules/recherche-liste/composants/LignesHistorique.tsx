// Leçons déjà regardées : écran 16 (élève) et écran 25 (fiche d'un utilisateur).
import CarteLecon from '@/src/socle/composants/CarteLecon';
import type { LeconVue } from '../types';

const date = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Douala' });

export default function LignesHistorique({ lecons }: { lecons: LeconVue[] }) {
  return (
    <div>
      {lecons.map((l) => (
        <div key={l.leconId} className="flex gap-3" style={{ alignItems: 'center' }}>
          <div className="grow">
            <CarteLecon
              ligne
              progression={l.progression}
              lecon={{
                id: l.leconId,
                titre: l.titre,
                chapitre: l.chapitre,
                matiere: { nom: l.matiere, symbole: l.symbole ?? undefined, couleur: l.couleur ?? undefined },
                duree: l.duree,
                nombreVues: 0,
                reserveeAbonnes: l.reserveeAbonnes,
                miniature: l.miniature ?? undefined,
              }}
            />
          </div>
          <div className="text-center" style={{ paddingRight: 12 }}>
            {l.terminee ? <span className="badge badge-success">Terminée</span> : <strong className="small">{l.progression} %</strong>}
            <div className="xsmall muted mt-1">{date(l.date)}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
