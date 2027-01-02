import { useCallback, useEffect, useRef, useState } from 'react';
import { ErreurApi } from '@/src/socle/api/client';

/** Charge des données à l'ouverture de la page et gère chargement, erreur et rechargement. */
export function useDonnees<T>(charger: () => Promise<T>) {
  const [donnees, setDonnees] = useState<T | null>(null);
  const [erreur, setErreur] = useState<ErreurApi | null>(null);
  const [chargement, setChargement] = useState(true);

  const demande = useRef(0);

  const recharger = useCallback(() => {
    // Seule la réponse à la dernière demande compte (changement rapide d'onglet ou de période).
    const numero = ++demande.current;
    const actuelle = () => numero === demande.current;
    setChargement(true);
    setErreur(null);
    charger()
      .then((d) => actuelle() && setDonnees(d))
      .catch((e) =>
        actuelle() && setErreur(e instanceof ErreurApi ? e : new ErreurApi(500, 'Une erreur est survenue. Réessaie.')),
      )
      .finally(() => actuelle() && setChargement(false));
  }, [charger]);

  useEffect(() => {
    recharger();
  }, [recharger]);

  return { donnees, erreur, chargement, recharger };
}