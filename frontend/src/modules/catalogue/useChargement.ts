// Petit hook commun aux 6 pages : charge des données à l'ouverture et à chaque clic sur « Réessayer ».
import { useEffect, useState } from 'react';

export function useChargement<T>(charger: () => Promise<T>, dependances: readonly unknown[]) {
  const [donnees, setDonnees] = useState<T | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [essai, setEssai] = useState(0);

  useEffect(() => {
    let actif = true;
    setDonnees(null);
    setErreur(null);
    charger().then(
      (valeur) => {
        if (actif) setDonnees(valeur);
      },
      (e: unknown) => {
        if (actif) setErreur(e instanceof Error ? e.message : String(e));
      },
    );
    return () => {
      actif = false;
    };
    // dependances est fourni explicitement par chaque page (identifiant de route + jeton).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependances, essai]);

  return { donnees, erreur, reessayer: () => setEssai((n) => n + 1) };
}
