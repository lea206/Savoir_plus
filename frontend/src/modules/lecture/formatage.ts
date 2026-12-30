// Utilitaires de formatage pour le module lecture.

export function formaterDuree(secondes: number | null | undefined): string {
  if (!secondes || secondes <= 0) return '0:00';
  const total = Math.floor(secondes);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function formaterDureeLongue(secondes: number | null | undefined): string {
  if (!secondes || secondes <= 0) return '0 min';
  const total = Math.floor(secondes);
  const m = Math.floor(total / 60);
  const s = total % 60;
  if (s === 0) return `${m} min`;
  return `${m} min ${String(s).padStart(2, '0')}`;
}

export function formaterTailleFichier(octets: number | null | undefined): string {
  if (!octets || octets <= 0) return 'PDF';
  if (octets < 1024 * 1024) {
    return `${Math.round(octets / 1024)} Ko`;
  }
  return `${(octets / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`;
}

export function formaterDateFr(dateIso: string | null | undefined): string {
  if (!dateIso) return 'Récemment';
  const date = new Date(dateIso);
  if (Number.isNaN(date.getTime())) return 'Récemment';
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formaterNombre(n: number): string {
  return new Intl.NumberFormat('fr-FR').format(n);
}

export function initiales(nom: string | null | undefined): string {
  if (!nom) return 'SP';
  const mots = nom
    .replace(/^(M\.|Mme|Dr|Pr)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (mots.length === 0) return 'SP';
  if (mots.length === 1) return mots[0].slice(0, 2).toUpperCase();
  return `${mots[0][0]}${mots[1][0]}`.toUpperCase();
}

export function pourcentageProgression(position: number, duree: number | null | undefined): number {
  if (!duree || duree <= 0) return 0;
  return Math.min(100, Math.round((position / duree) * 100));
}
