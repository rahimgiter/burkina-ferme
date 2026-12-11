export const INCUBATION_DAYS: Record<string, number> = {
  poule_pondeuse: 21,
  poulet_chair: 21,
  pintade: 26,
  canard: 28,
  dinde: 28,
  caille: 18,
  oie: 30,
};

export const INCUBABLE_SPECIES = [
  { value: 'poule_pondeuse', label: 'Poule pondeuse' },
  { value: 'poulet_chair', label: 'Poulet de chair' },
  { value: 'pintade', label: 'Pintade' },
  { value: 'canard', label: 'Canard' },
  { value: 'dinde', label: 'Dinde' },
  { value: 'caille', label: 'Caille' },
  { value: 'oie', label: 'Oie' },
] as const;

export function getSpeciesLabel(v: string): string {
  return INCUBABLE_SPECIES.find((s) => s.value === v)?.label || v;
}

export const INCUBATOR_STATUS = [
  { value: 'active', label: 'Active', color: 'bg-emerald-100 text-emerald-700' },
  { value: 'maintenance', label: 'Maintenance', color: 'bg-amber-100 text-amber-700' },
  { value: 'off', label: 'Hors service', color: 'bg-rose-100 text-rose-700' },
] as const;

export function getIncubatorStatusMeta(v: string) {
  return INCUBATOR_STATUS.find((s) => s.value === v) || INCUBATOR_STATUS[0];
}

export const CYCLE_STATUS = [
  { value: 'incubating', label: 'En cours', color: 'bg-blue-100 text-blue-700' },
  { value: 'completed', label: 'Termine', color: 'bg-emerald-100 text-emerald-700' },
  { value: 'failed', label: 'Echec', color: 'bg-rose-100 text-rose-700' },
  { value: 'cancelled', label: 'Annule', color: 'bg-stone-100 text-stone-600' },
] as const;

export function getCycleStatusMeta(v: string) {
  return CYCLE_STATUS.find((s) => s.value === v) || CYCLE_STATUS[0];
}

export function formatDate(s: string): string {
  return new Date(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function daysBetween(a: Date, b: Date): number {
  return Math.floor((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

export function computeProgress(startedAt: string, expectedHatchDate: string): {
  daysElapsed: number;
  totalDays: number;
  percent: number;
  daysRemaining: number;
} {
  const start = new Date(startedAt);
  const end = new Date(expectedHatchDate);
  const now = new Date();
  const totalDays = daysBetween(start, end);
  const daysElapsed = Math.max(0, Math.min(totalDays, daysBetween(start, now)));
  const percent = totalDays > 0 ? Math.round((daysElapsed / totalDays) * 100) : 0;
  const daysRemaining = Math.max(0, daysBetween(now, end));
  return { daysElapsed, totalDays, percent, daysRemaining };
}

export function computeRates(cycle: {
  eggCount: number;
  fertileEggs: number | null;
  hatchedCount: number | null;
}) {
  const fertile = cycle.fertileEggs || 0;
  const hatched = cycle.hatchedCount || 0;

  const fertilityRate = cycle.eggCount > 0 ? (fertile / cycle.eggCount) * 100 : 0;
  const hatchRateOnSet = cycle.eggCount > 0 ? (hatched / cycle.eggCount) * 100 : 0;
  const hatchRateOnFertile = fertile > 0 ? (hatched / fertile) * 100 : 0;

  return {
    fertilityRate: Math.round(fertilityRate * 10) / 10,
    hatchRateOnSet: Math.round(hatchRateOnSet * 10) / 10,
    hatchRateOnFertile: Math.round(hatchRateOnFertile * 10) / 10,
  };
}