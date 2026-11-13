export const PLATFORMS = ['HTB', 'FlagYard', 'TryHackMe', 'Other'] as const;
export const DIFFICULTIES = [
  'Very Easy',
  'Easy',
  'Medium',
  'Hard',
  'Insane',
] as const;
export const STATUSES = ['Solved', 'In Progress'] as const;

export interface Writeup {
  id: number;
  title: string;
  platform: (typeof PLATFORMS)[number];
  difficulty: (typeof DIFFICULTIES)[number];
  date: string;
  status: (typeof STATUSES)[number];
  notes: string;
}
