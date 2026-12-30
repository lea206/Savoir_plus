//Ce fichier permt au lieu d;afficher une pages ne non connxion d'afficher plutot un bandeau tout en haut de 
// la page sur laquelle on se trouvait initialement 

import { WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function BandeauHorsConnexion() {
  const [enLigne, setEnLigne] = useState(navigator.onLine);

  useEffect(() => {
    const allume = () => setEnLigne(true);
    const eteint = () => setEnLigne(false);
    window.addEventListener('online', allume);
    window.addEventListener('offline', eteint);
    return () => {
      window.removeEventListener('online', allume);
      window.removeEventListener('offline', eteint);
    };
  }, []);

  if (enLigne) return null;

  return (
    <div className="alert alert-warning" role="status"
         style={{ position: 'sticky', top: 0, zIndex: 150, borderRadius: 0 }}>
      <WifiOff size={18} aria-hidden="true" />
      <span>Vous êtes hors connexion. Certaines fonctions sont indisponibles.</span>
    </div>
  );
}