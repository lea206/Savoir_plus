// Mise en page de l'espace élève : recherche en haut, menu latéral, barre du bas sur téléphone.
import { Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import EspaceProtege from '../session/EspaceProtege';
import { useLangue } from '../langue/langue';
import CadreApplication from './CadreApplication';
import { liensBas, liensEleve } from './liens';

function RechercheRapide() {
  const naviguer = useNavigate();
  const en = useLangue() === 'en';

  // Ouvre la page Recherche, qui lit le paramètre q.
  function rechercher(donnees: FormData) {
    const q = String(donnees.get('q') ?? '').trim();
    naviguer(`/eleve/recherche${q ? `?q=${encodeURIComponent(q)}` : ''}`);
  }

  return (
    <form className="search input-icon" role="search" action={rechercher}>
      <Search size={18} aria-hidden="true" />
      <input
        className="input"
        name="q"
        type="search"
        aria-label={en ? 'Search' : 'Rechercher'}
        placeholder={en ? 'Search for a lesson, a subject, a chapter…' : 'Rechercher une leçon, une matière, un chapitre…'}
      />
    </form>
  );
}

export default function MiseEnPageEleve() {
  return (
    <EspaceProtege>
      <CadreApplication
        accueil="/eleve"
        choixLangue
        nomMenu="Navigation de l'espace élève"
        groupes={liensEleve}
        liensCompte={[...liensEleve[1].liens].reverse()}
        liensBas={liensBas}
        enTete={<RechercheRapide />}
      />
    </EspaceProtege>
  );
}
