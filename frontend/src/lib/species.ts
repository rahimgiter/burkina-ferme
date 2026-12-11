export interface Species {
  value: string;
  label: string;
  category: 'volaille' | 'mammifere' | 'aquatique' | 'insecte';
  icon: string;
}

export const SPECIES: Species[] = [
  { value: 'poule_pondeuse', label: 'Poule pondeuse', category: 'volaille', icon: 'Egg' },
  { value: 'poulet_chair', label: 'Poulet de chair', category: 'volaille', icon: 'Bird' },
  { value: 'pintade', label: 'Pintade', category: 'volaille', icon: 'Bird' },
  { value: 'canard', label: 'Canard', category: 'volaille', icon: 'Bird' },
  { value: 'dinde', label: 'Dinde', category: 'volaille', icon: 'Bird' },
  { value: 'porc', label: 'Porc', category: 'mammifere', icon: 'PiggyBank' },
  { value: 'mouton', label: 'Mouton', category: 'mammifere', icon: 'Beef' },
  { value: 'chevre', label: 'Chèvre', category: 'mammifere', icon: 'Beef' },
  { value: 'bovin', label: 'Bovin', category: 'mammifere', icon: 'Beef' },
  { value: 'lapin', label: 'Lapin', category: 'mammifere', icon: 'Rabbit' },
  { value: 'cobaye', label: 'Cobaye', category: 'mammifere', icon: 'Rabbit' },
  { value: 'poisson', label: 'Poisson', category: 'aquatique', icon: 'Fish' },
  { value: 'abeille', label: 'Abeille', category: 'insecte', icon: 'Hexagon' },
];

export function getSpeciesMeta(value: string): Species {
  return SPECIES.find((s) => s.value === value) || SPECIES[0];
}

export const SPECIES_CATEGORIES = [
  { value: 'all', label: 'Tous' },
  { value: 'volaille', label: 'Volaille' },
  { value: 'mammifere', label: 'Mammifères' },
  { value: 'aquatique', label: 'Aquatique' },
  { value: 'insecte', label: 'Insectes' },
];

export const PRODUCTION_TYPES = [
  { value: 'ponte', label: 'Ponte' },
  { value: 'chair', label: 'Chair' },
  { value: 'reproduction', label: 'Reproduction' },
  { value: 'mixte', label: 'Mixte' },
  { value: 'lait', label: 'Lait' },
  { value: 'autre', label: 'Autre' },
];

export function getProductionTypeLabel(value: string): string {
  return PRODUCTION_TYPES.find((p) => p.value === value)?.label || value;
}