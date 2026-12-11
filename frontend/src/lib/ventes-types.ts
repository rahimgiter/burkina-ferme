export const SALE_STATUS = [
  { value: 'pending', label: 'Impayee', color: 'bg-rose-100 text-rose-700 border-rose-200', dot: 'bg-rose-500' },
  { value: 'partial', label: 'Partielle', color: 'bg-amber-100 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
  { value: 'paid', label: 'Payee', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  { value: 'cancelled', label: 'Annulee', color: 'bg-stone-100 text-stone-500 border-stone-200', dot: 'bg-stone-400' },
] as const;

export function getSaleStatusMeta(value: string) {
  return SALE_STATUS.find((s) => s.value === value) || SALE_STATUS[0];
}

export const PAYMENT_METHODS = [
  { value: 'cash', label: 'Especes' },
  { value: 'mobile_money', label: 'Mobile Money' },
  { value: 'bank_transfer', label: 'Virement' },
  { value: 'check', label: 'Cheque' },
  { value: 'credit', label: 'Credit' },
] as const;

export function getPaymentMethodLabel(value: string) {
  return PAYMENT_METHODS.find((m) => m.value === value)?.label || value;
}

export function formatXOF(value: number): string {
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(value) + ' FCFA';
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}