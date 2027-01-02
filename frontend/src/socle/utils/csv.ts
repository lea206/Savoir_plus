/** Télécharge un CSV lisible par Excel : point-virgule et marque UTF-8. */
export function telechargerCsv(nom: string, lignes: (string | number)[][]) {
  // Un texte commençant par = + - @ serait lu comme une formule par un tableur.
  const cellule = (v: string | number) =>
    `"${String(typeof v === 'string' && /^[=+\-@]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
  const texte = `\uFEFF${lignes.map((l) => l.map(cellule).join(';')).join('\r\n')}`;
  const adresse = URL.createObjectURL(new Blob([texte], { type: 'text/csv;charset=utf-8' }));
  const lien = document.createElement('a');
  lien.href = adresse;
  lien.download = nom;
  lien.click();
  setTimeout(() => URL.revokeObjectURL(adresse), 1000);
}
