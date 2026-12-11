export const EQUIPMENT_CATEGORIES = [
  'vehicule',
  'tracteur',
  'pompe',
  'couveuse',
  'mangeoire',
  'abreuvoir',
  'generateur',
  'outillage',
  'informatique',
  'autre',
] as const;

export const EQUIPMENT_STATUS = [
  'active',
  'maintenance',
  'broken',
  'retired',
] as const;

export const MAINTENANCE_TYPES = [
  'preventive',
  'corrective',
  'inspection',
] as const;

export const MAINTENANCE_STATUS = [
  'scheduled',
  'in_progress',
  'completed',
  'cancelled',
] as const;