import type { Classe, Cycle, SystemeEducatif } from '../types.ts';

export const systemesEducatifs: SystemeEducatif[] = [
  { id: 'sys-fr', nom: 'Francophone' },
  { id: 'sys-en', nom: 'Anglophone' },
];

export const cyclesEducatifs: Cycle[] = [
  { id: 'cyc-fr-1', nom: 'Premier cycle', ordre: 1, systemeId: 'sys-fr' },
  { id: 'cyc-fr-2', nom: 'Second cycle', ordre: 2, systemeId: 'sys-fr' },
  { id: 'cyc-en-1', nom: 'Premier cycle', ordre: 1, systemeId: 'sys-en' },
  { id: 'cyc-en-2', nom: 'Second cycle', ordre: 2, systemeId: 'sys-en' },
];

export const classesEducatives: Classe[] = [
  { id: 'cls-6e', nom: '6e', ordre: 1, cycleId: 'cyc-fr-1' },
  { id: 'cls-5e', nom: '5e', ordre: 2, cycleId: 'cyc-fr-1' },
  { id: 'cls-4e', nom: '4e', ordre: 3, cycleId: 'cyc-fr-1' },
  { id: 'cls-3e', nom: '3e', ordre: 4, cycleId: 'cyc-fr-1' },
  { id: 'cls-2nde', nom: '2nde', ordre: 5, cycleId: 'cyc-fr-2' },
  { id: 'cls-1ere', nom: '1ère', ordre: 6, cycleId: 'cyc-fr-2' },
  { id: 'cls-tle', nom: 'Terminale', ordre: 7, cycleId: 'cyc-fr-2' },
  { id: 'cls-f1', nom: 'Form 1', ordre: 8, cycleId: 'cyc-en-1' },
  { id: 'cls-f2', nom: 'Form 2', ordre: 9, cycleId: 'cyc-en-1' },
  { id: 'cls-f3', nom: 'Form 3', ordre: 10, cycleId: 'cyc-en-1' },
  { id: 'cls-f4', nom: 'Form 4', ordre: 11, cycleId: 'cyc-en-1' },
  { id: 'cls-f5', nom: 'Form 5', ordre: 12, cycleId: 'cyc-en-1' },
  { id: 'cls-ls', nom: 'Lower Sixth', ordre: 13, cycleId: 'cyc-en-2' },
  { id: 'cls-us', nom: 'Upper Sixth', ordre: 14, cycleId: 'cyc-en-2' },
];

export function getCyclesForSystem(systemeId: string): Cycle[] {
  return cyclesEducatifs.filter((cycle) => cycle.systemeId === systemeId);
}

export function getClassesForCycle(cycleId: string): Classe[] {
  return classesEducatives.filter((classe) => classe.cycleId === cycleId);
}
