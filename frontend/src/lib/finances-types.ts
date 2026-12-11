export const EXPENSE_CATEGORIES = [
  { value: 'aliment', label: 'Aliment', color: 'bg-amber-100 text-amber-700' },
  { value: 'intrant', label: 'Intrant', color: 'bg-lime-100 text-lime-700' },
  { value: 'salaire', label: 'Salaire', color: 'bg-blue-100 text-blue-700' },
  { value: 'sante', label: 'Sante', color: 'bg-rose-100 text-rose-700' },
  { value: 'transport', label: 'Transport', color: 'bg-violet-100 text-violet-700' },
  { value: 'eau_electricite', label: 'Eau / Electricite', color: 'bg-cyan-100 text-cyan-700' },
  { value: 'entretien', label: 'Entretien', color: 'bg-slate-100 text-slate-700' },
  { value: 'materiel', label: 'Materiel', color: 'bg-stone-100 text-stone-700' },
  { value: 'divers', label: 'Divers', color: 'bg-neutral-100 text-neutral-700' },
] as const;

export const REVENUE_CATEGORIES = [
  { value: 'vente_directe', label: 'Vente directe', color: 'bg-emerald-100 text-emerald-700' },
  { value: 'prestation', label: 'Prestation', color: 'bg-teal-100 text-teal-700' },
  { value: 'subvention', label: 'Subvention', color: 'bg-sky-100 text-sky-700' },
  { value: 'autre', label: 'Autre', color: 'bg-neutral-100 text-neutral-700' },
] as const;

export function getExpenseCategoryMeta(v: string) {
  return EXPENSE_CATEGORIES.find((c) => c.value === v) || EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1];
}
export function getRevenueCategoryMeta(v: string) {
  return REVENUE_CATEGORIES.find((c) => c.value === v) || REVENUE_CATEGORIES[REVENUE_CATEGORIES.length - 1];
}

export function formatXOF(n: number): string {
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n) + ' FCFA';
}

export function formatDate(s: string): string {
  return new Date(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

export const MONTHS_FR = [
  'Janvier', 'Fevrier', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Aout', 'Septembre', 'Octobre', 'Novembre', 'Decembre',
];