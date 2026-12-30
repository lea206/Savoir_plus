let enCours = 0;
const ecouteurs = new Set<() => void>();
const prevenir = () => ecouteurs.forEach((f) => f());

export function debutAppel() { enCours += 1; prevenir(); }
export function finAppel() { enCours = Math.max(0, enCours - 1); prevenir(); }
export function abonner(f: () => void) { ecouteurs.add(f); return () => { ecouteurs.delete(f); }; }
export function appelsEnCours() { return enCours; }