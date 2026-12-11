export const PERIOD_PRESETS = [
  { value: '7d', label: '7 derniers jours' },
  { value: '30d', label: '30 derniers jours' },
  { value: '90d', label: '90 derniers jours' },
  { value: 'month', label: 'Mois en cours' },
  { value: 'prev_month', label: 'Mois precedent' },
  { value: 'year', label: 'Annee en cours' },
  { value: 'custom', label: 'Personnalise' },
] as const;

export type PeriodPreset = typeof PERIOD_PRESETS[number]['value'];

export function getDateRange(preset: PeriodPreset, customFrom?: string, customTo?: string) {
  const now = new Date();
  const to = new Date(now);
  to.setHours(23, 59, 59, 999);

  let from = new Date(now);
  from.setHours(0, 0, 0, 0);

  switch (preset) {
    case '7d':
      from.setDate(from.getDate() - 7);
      break;
    case '30d':
      from.setDate(from.getDate() - 30);
      break;
    case '90d':
      from.setDate(from.getDate() - 90);
      break;
    case 'month':
      from = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'prev_month':
      from = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      to.setDate(0);
      to.setHours(23, 59, 59, 999);
      break;
    case 'year':
      from = new Date(now.getFullYear(), 0, 1);
      break;
    case 'custom':
      if (customFrom) from = new Date(customFrom);
      if (customTo) {
        to.setTime(new Date(customTo).getTime());
        to.setHours(23, 59, 59, 999);
      }
      break;
  }

  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  };
}

export function formatXOF(n: number): string {
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n) + ' FCFA';
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(n);
}

export function getVariationColor(v: number, invert: boolean = false): string {
  if (v === 0) return 'text-stone-500';
  const positive = invert ? v < 0 : v > 0;
  return positive ? 'text-emerald-600' : 'text-rose-600';
}