import { useSyncExternalStore } from 'react';
import { abonner, appelsEnCours } from '../api/chargement';

export default function BarreChargement() {
  const actif = useSyncExternalStore(abonner, appelsEnCours) > 0;
  if (!actif) return null;
  return <div className="barre-chargement" role="progressbar" aria-label="Chargement" />;
}