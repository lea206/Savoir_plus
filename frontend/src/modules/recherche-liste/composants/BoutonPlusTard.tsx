// Bouton « Plus tard » : ajoute ou retire une leçon de la liste de l'élève.
import { Bookmark } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ajouterPlusTard, listerPlusTard, retirerPlusTard } from '../api';

export default function BoutonPlusTard({ leconId, className }: { leconId: number; className?: string }) {
  const [gardee, setGardee] = useState(false);
  const [occupe, setOccupe] = useState(true);

  useEffect(() => {
    let actif = true;
    setOccupe(true);
    listerPlusTard()
      .then((liste) => actif && setGardee(liste.some((l) => l.leconId === leconId)))
      .catch(() => {})
      .finally(() => actif && setOccupe(false));
    return () => {
      actif = false;
    };
  }, [leconId]);

  const basculer = async () => {
    setOccupe(true);
    try {
      await (gardee ? retirerPlusTard(leconId) : ajouterPlusTard(leconId));
      setGardee(!gardee);
    } catch {
      // L'état affiché reste celui du serveur ; l'élève peut réessayer.
    } finally {
      setOccupe(false);
    }
  };

  return (
    <button type="button" className={className} aria-pressed={gardee} disabled={occupe} onClick={basculer}>
      <Bookmark className={`w-4 h-4 ${gardee ? 'fill-current' : ''}`} aria-hidden="true" />
      {gardee ? 'Dans ma liste' : 'Plus tard'}
    </button>
  );
}
