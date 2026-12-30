// // Page provisoire : à remplacer par le vrai contenu dans chaque page.
// type Props = { numero: string; titre: string };

// export default function PageAFaire({ numero, titre }: Props) {
//   return (
//     <div className="page-a-faire">
//       <p className="muted">Savoir+ · Écran {numero}</p>
//       <h1>{titre}</h1>
//       <p className="muted">Page en construction.</p>
//     </div>
//   );
// }


// Écran 38 : page introuvable.
const ACCUEIL = '/';            // à remplacer par la route de l'accueil (voir App.tsx)
const RECHERCHE = '/recherche'; // route de l'écran 15 (voir modules/recherche-liste/routes.tsx)

export default function PageIntrouvable() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center justify-center p-4">
      <div className="card w-full text-center">
        <div
          className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-blue-700"
          aria-hidden="true"
        >
        <img
          src="/icones/logo-savoirplus.svg"
          alt="Savoir+"
          className="h-16 w-16"
        />
        </div>
        <p className="text-6xl font-extrabold text-blue-700">404</p>
        <h1 className="mt-2 text-xl font-bold">Cette page n'existe pas</h1>
        <p className="mt-2 text-sm">
          Le lien est peut-être incorrect, ou la leçon a été déplacée. Reviens à l'accueil
          ou lance une recherche.
        </p>
        <div className="mt-4 flex flex-col items-center gap-2">
          <a className="btn btn-primary" href={ACCUEIL}>Aller à l'accueil</a>
          <a className="btn" href={RECHERCHE}>Rechercher une leçon</a>
        </div>
      </div>
    </div>
  );
}