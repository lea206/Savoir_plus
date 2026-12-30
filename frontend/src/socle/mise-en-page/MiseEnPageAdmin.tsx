// Mise en page de l'espace administrateur, réservée au rôle ADMIN.
import { useLocation } from 'react-router-dom';
import FilAriane from '../composants/FilAriane';
import EspaceProtege from '../session/EspaceProtege';
import CadreApplication from './CadreApplication';
import { estActif, liensAdmin } from './liens';

export default function MiseEnPageAdmin() {
  const { pathname } = useLocation();
  const page = liensAdmin.flatMap((groupe) => groupe.liens).find((lien) => estActif(lien, pathname));

  return (
    <EspaceProtege admin>
      <CadreApplication
        accueil="/admin"
        nomMenu="Navigation de l'administration"
        groupes={liensAdmin}
        liensCompte={liensAdmin[3].liens}
        sombre
        enTete={
          <FilAriane elements={[{ titre: 'Administration', lien: '/admin' }, ...(page ? [{ titre: page.titre }] : [])]} />
        }
      />
    </EspaceProtege>
  );
}
