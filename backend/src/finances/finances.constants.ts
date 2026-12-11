export const EXPENSE_CATEGORIES = [
  'aliment',
  'intrant',
  'salaire',
  'sante',
  'transport',
  'eau_electricite',
  'entretien',
  'materiel',
  'divers',
] as const;

export const REVENUE_CATEGORIES = [
  'vente_directe',
  'prestation',
  'subvention',
  'autre',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
export type RevenueCategory = (typeof REVENUE_CATEGORIES)[number];