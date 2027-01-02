// Écran 38 des maquettes : Page introuvable (404)
// À faire : contenu de la page.
// import PageAFaire from '@/src/socle/composants/PageAFaire';

// export default function PageIntrouvable() {
//   return <PageAFaire numero="38" titre="Page introuvable (404)" />;
// }

// Écran 38 des maquettes : Page introuvable (404)
import { Link } from 'react-router-dom';

export default function PageIntrouvable() {
  return (
    <div className="container" style={{ padding: '48px 24px' }}>
      <div className="card" style={{ maxWidth: 440, margin: '0 auto' }}>
        <div className="empty-state">
          <img src="/icones/logo-savoirplus.svg" alt="" width={64} height={64} />
          <p style={{ font: '700 56px var(--font-title)', color: 'var(--primary-600)' }}>404</p>
          <h1>Cette page n'existe pas</h1>
          <p>
            Le lien est peut-être incorrect, ou la leçon a été déplacée. Reviens à l'accueil
            ou lance une recherche.
          </p>
          <div className="flex gap-2 wrap" style={{ justifyContent: 'center' }}>
            <Link className="btn btn-primary" to="/eleve">Aller à mon espace</Link>
            <Link className="btn btn-secondary" to="/eleve/recherche">Rechercher une leçon</Link>
          </div>
        </div>
      </div>
    </div>
  );
}