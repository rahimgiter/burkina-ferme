export const PURCHASE_STATUS = [
  { value: 'draft', label: 'Brouillon', color: 'bg-stone-100 text-stone-700 border-stone-200', dot: 'bg-stone-400' },
  { value: 'sent', label: 'Envoyee', color: 'bg-blue-100 text-blue-700 border-blue-200', dot: 'bg-blue-500' },
  { value: 'partial', label: 'Partielle', color: 'bg-amber-100 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
  { value: 'received', label: 'Recue', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  { value: 'cancelled', label: 'Annulee', color: 'bg-rose-100 text-rose-700 border-rose-200', dot: 'bg-rose-500' },
] as const;

export function getPurchaseStatusMeta(v: string) {
  return PURCHASE_STATUS.find((s) => s.value === v) || PURCHASE_STATUS[0];
}

export function formatXOF(n: number): string {
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n) + ' FCFA';
}

export function formatDate(s: string): string {
  return new Date(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}