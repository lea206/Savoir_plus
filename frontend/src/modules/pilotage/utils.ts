// Module pilotage : formatage.
const nombres = new Intl.NumberFormat('fr-FR');
export const nombre = (n: number) => nombres.format(n);

/** 29400 secondes donnent « 8 h 10 ». */
export function duree(secondes: number) {
  const minutes = Math.floor(secondes / 60);
  const heures = Math.floor(minutes / 60);
  return heures ? `${nombre(heures)} h ${String(minutes % 60).padStart(2, '0')}` : `${minutes} min`;
}

/** « il y a 2 h », « hier », puis la date. */
export function ilYA(iso: string) {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  if (minutes < 24 * 60) return `il y a ${Math.floor(minutes / 60)} h`;
  const jours = Math.floor(minutes / 1440);
  if (jours === 1) return 'hier';
  if (jours < 7) return `il y a ${jours} j`;
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', timeZone: 'Africa/Douala' });
}

/** Libellé d'un point : jour, ou mois quand la période est d'un an. */
export function libelleJour(iso: string, annee: boolean) {
  const date = new Date(`${iso}T12:00:00Z`);
  return date.toLocaleDateString('fr-FR', annee ? { month: 'short', timeZone: 'UTC' } : { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

export const initiales = (nom: string) =>
  nom.split(' ').map((mot) => mot[0] ?? '').slice(0, 2).join('').toUpperCase();
