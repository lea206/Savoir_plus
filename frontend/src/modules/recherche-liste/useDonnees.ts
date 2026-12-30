import { useCallback, useEffect, useState } from 'react';
import { ErreurApi } from '@/src/socle/api/client';

/** Charge des données à l'ouverture de la page et gère chargement, erreur et rechargement. */
export function useDonnees<T>(charger: () => Promise<T>) {
  const [donnees, setDonnees] = useState<T | null>(null);
  const [erreur, setErreur] = useState<ErreurApi | null>(null);
  const [chargement, setChargement] = useState(true);

  const recharger = useCallback(() => {
    setChargement(true);
    setErreur(null);
    charger()
      .then(setDonnees)
      .catch((e) =>
        setErreur(e instanceof ErreurApi ? e : new ErreurApi(500, 'Une erreur est survenue. Réessaie.')),
      )
      .finally(() => setChargement(false));
  }, [charger]);

  useEffect(() => {
    recharger();
  }, [recharger]);

  return { donnees, erreur, chargement, recharger };
}