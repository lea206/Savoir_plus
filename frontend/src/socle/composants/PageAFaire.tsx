// Page provisoire : à remplacer par le vrai contenu dans chaque page.
type Props = { numero: string; titre: string };

export default function PageAFaire({ numero, titre }: Props) {
  return (
    <main className="page-a-faire">
      <p>Savoir+ · Écran {numero}</p>
      <h1>{titre}</h1>
      <p>Page en construction.</p>
    </main>
  );
}
