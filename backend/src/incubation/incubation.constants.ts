export const INCUBATION_DAYS: Record<string, number> = {
  poule_pondeuse: 21,
  poulet_chair: 21,
  pintade: 26,
  canard: 28,
  dinde: 28,
  caille: 18,
  oie: 30,
};

export const INCUBATOR_STATUS = ['active', 'maintenance', 'off'] as const;
export const CYCLE_STATUS = ['incubating', 'completed', 'failed', 'cancelled'] as const;

export const INCUBABLE_SPECIES = [
  'poule_pondeuse',
  'poulet_chair',
  'pintade',
  'canard',
  'dinde',
  'caille',
  'oie',
] as const;