export const ITEM_CATEGORIES = [
  { value: 'aliment', label: 'Aliment', color: 'bg-amber-100 text-amber-700' },
  { value: 'semence', label: 'Semence', color: 'bg-emerald-100 text-emerald-700' },
  { value: 'engrais', label: 'Engrais', color: 'bg-lime-100 text-lime-700' },
  { value: 'phytosanitaire', label: 'Phytosanitaire', color: 'bg-rose-100 text-rose-700' },
  { value: 'vaccin', label: 'Vaccin', color: 'bg-blue-100 text-blue-700' },
  { value: 'medicament', label: 'Médicament', color: 'bg-indigo-100 text-indigo-700' },
  { value: 'materiel', label: 'Matériel', color: 'bg-stone-100 text-stone-700' },
  { value: 'equipement', label: 'Équipement', color: 'bg-slate-100 text-slate-700' },
  { value: 'piece', label: 'Pièce', color: 'bg-zinc-100 text-zinc-700' },
  { value: 'emballage', label: 'Emballage', color: 'bg-orange-100 text-orange-700' },
  { value: 'recolte', label: 'Récolte', color: 'bg-green-100 text-green-700' },
  { value: 'marchandise', label: 'Marchandise', color: 'bg-violet-100 text-violet-700' },
  { value: 'autre', label: 'Autre', color: 'bg-neutral-100 text-neutral-700' },
] as const;

export const ITEM_UNITS = [
  { value: 'kg', label: 'kg' },
  { value: 'g', label: 'g' },
  { value: 'L', label: 'L' },
  { value: 'mL', label: 'mL' },
  { value: 'sac', label: 'sac' },
  { value: 'unite', label: 'unité' },
  { value: 'boite', label: 'boîte' },
  { value: 'flacon', label: 'flacon' },
  { value: 'dose', label: 'dose' },
  { value: 'sachet', label: 'sachet' },
] as const;

export function getCategoryMeta(value: string) {
  return ITEM_CATEGORIES.find((c) => c.value === value) || ITEM_CATEGORIES[ITEM_CATEGORIES.length - 1];
}

export function getUnitLabel(value: string) {
  return ITEM_UNITS.find((u) => u.value === value)?.label || value;
}

export function formatXOF(value: number): string {
  return new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  }).format(value) + ' FCFA';
}