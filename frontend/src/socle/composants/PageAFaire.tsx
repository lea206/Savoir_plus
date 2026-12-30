// Page provisoire : à remplacer par le vrai contenu dans chaque page.
type Props = { numero: string; titre: string };

export default function PageAFaire({ numero, titre }: Props) {
  return (
    <div className="page-a-faire">
      <p className="muted">Savoir+ · Écran {numero}</p>
      <h1>{titre}</h1>
      <p className="muted">Page en construction.</p>
    </div>
  );
}
