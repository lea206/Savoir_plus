export type CameroonSeasonId = 'default' | 'noel' | 'jeunesse' | 'saint-valentin' | 'femme';

export interface CameroonSeason {
  id: CameroonSeasonId;
  heroImage: string;
  pinkFilter: boolean;
  tagFr?: string;
  tagEn?: string;
}

const SEASONS: Record<CameroonSeasonId, CameroonSeason> = {
  noel: {
    id: 'noel',
    heroImage: '/assets/aistudio/Gemini_Generated_Image_aacf7c119b12ee46_19f8e412.jpeg',
    pinkFilter: false,
    tagFr: 'Joyeuses Fêtes · Cameroun',
    tagEn: 'Festive Season · Cameroon',
  },
  jeunesse: {
    id: 'jeunesse',
    heroImage: '/assets/aistudio/Gemini_Generated_Image_a248c5a5adb6eab3_9df5a3b8.jpeg',
    pinkFilter: false,
    tagFr: 'Fête de la Jeunesse · Cameroun',
    tagEn: 'National Youth Day · Cameroon',
  },
  'saint-valentin': {
    id: 'saint-valentin',
    heroImage: '/assets/aistudio/Gemini_Generated_Image_84f2a297123b9ce5_78c37001.jpeg',
    pinkFilter: true,
    tagFr: 'Saint-Valentin · Savoir+',
    tagEn: 'Valentine’s Day · Savoir+',
  },
  femme: {
    id: 'femme',
    heroImage: '/assets/aistudio/Gemini_Generated_Image_84f2a297123b9ce5_78c37001.jpeg',
    pinkFilter: false,
    tagFr: '8 Mars · Journée de la Femme',
    tagEn: 'March 8 · Women’s Day',
  },
  default: {
    id: 'default',
    heroImage: '/assets/aistudio/Gemini_Generated_Image_787acf9455f3b1de_e7a3af46.jpeg',
    pinkFilter: false,
  },
};

function getCameroonMonthDay(date: Date): { month: number; day: number } {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Africa/Douala',
      month: 'numeric',
      day: 'numeric',
    }).formatToParts(date);

    const month = Number(parts.find((p) => p.type === 'month')?.value);
    const day = Number(parts.find((p) => p.type === 'day')?.value);
    if (Number.isFinite(month) && Number.isFinite(day)) {
      return { month, day };
    }
  } catch {
    // Fallback to local clock
  }
  return { month: date.getMonth() + 1, day: date.getDate() };
}

export function getCameroonSeason(date: Date = new Date()): CameroonSeason {
  const { month, day } = getCameroonMonthDay(date);

  // Noël : 1er décembre au 3 janvier
  if ((month === 12 && day >= 1) || (month === 1 && day <= 3)) {
    return SEASONS.noel;
  }

  // Fête de la Jeunesse : 9 février au 13 février
  if (month === 2 && day >= 9 && day <= 13) {
    return SEASONS.jeunesse;
  }

  // Saint-Valentin : 14 février (image du 8 mars avec filtre rose)
  if (month === 2 && day === 14) {
    return SEASONS['saint-valentin'];
  }

  // Journée Internationale de la Femme : 8 mars
  if (month === 3 && day === 8) {
    return SEASONS.femme;
  }

  return SEASONS.default;
}
