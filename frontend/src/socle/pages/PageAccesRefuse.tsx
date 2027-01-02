// Écran 37 des maquettes : Accès refusé (rôle requis)
// À faire : contenu de la page.
// import PageAFaire from '@/src/socle/composants/PageAFaire';

// export default function PageAccesRefuse() {
//   return <PageAFaire numero="37" titre="Accès refusé (rôle requis)" />;
// }

// Écran 37 des maquettes : Accès refusé (rôle requis)
import { Link } from 'react-router-dom';

export default function PageAccesRefuse() {
  return (
    <div className="container" style={{ padding: '48px 24px' }}>
      <div className="card" style={{ maxWidth: 440, margin: '0 auto' }}>
        <div className="empty-state">
          <img src="/icones/logo-savoirplus.svg" alt="" width={64} height={64} />
          <p style={{ font: '700 56px var(--font-title)', color: 'var(--primary-600)' }}>403</p>
          <h1>Accès réservé aux administrateurs</h1>
          <p>
            Ton compte n'a pas le rôle administrateur. Cet espace sert à gérer les contenus,
            les élèves et les abonnements de la plateforme.
          </p>
          <div className="flex gap-2 wrap" style={{ justifyContent: 'center' }}>
            <Link className="btn btn-primary" to="/eleve">Retour à mon espace</Link>
            <Link className="btn btn-secondary" to="/connexion">Changer de compte</Link>
          </div>
        </div>
      </div>
    </div>
  );
}