export const ITEM_CATEGORIES = [
  'aliment',
  'semence',
  'engrais',
  'phytosanitaire',
  'vaccin',
  'medicament',
  'materiel',
  'equipement',
  'piece',
  'emballage',
  'recolte',
  'marchandise',
  'autre',
] as const;

export const ITEM_UNITS = [
  'kg',
  'g',
  'L',
  'mL',
  'sac',
  'unite',
  'boite',
  'flacon',
  'dose',
  'sachet',
] as const;

export const MOVEMENT_TYPES = [
  'entry',
  'exit',
  'adjustment',
  'correction',
] as const;

export type ItemCategory = (typeof ITEM_CATEGORIES)[number];
export type ItemUnit = (typeof ITEM_UNITS)[number];
export type MovementType = (typeof MOVEMENT_TYPES)[number];