export const HEALTH_EVENT_TYPES = [
  { value: 'vaccination', label: 'Vaccination', color: 'bg-blue-100 text-blue-700 border-blue-200', icon: 'Syringe' },
  { value: 'treatment', label: 'Traitement', color: 'bg-rose-100 text-rose-700 border-rose-200', icon: 'Pill' },
  { value: 'observation', label: 'Observation', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: 'Eye' },
  { value: 'visit', label: 'Visite', color: 'bg-violet-100 text-violet-700 border-violet-200', icon: 'UserCheck' },
  { value: 'disinfection', label: 'Desinfection', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: 'SprayCan' },
] as const;

export function getHealthTypeMeta(v: string) {
  return HEALTH_EVENT_TYPES.find((t) => t.value === v) || HEALTH_EVENT_TYPES[0];
}

export const ADMINISTRATION_ROUTES = [
  { value: 'oral', label: 'Oral' },
  { value: 'injection_im', label: 'Injection IM' },
  { value: 'injection_sc', label: 'Injection SC' },
  { value: 'injection_iv', label: 'Injection IV' },
  { value: 'cutaneous', label: 'Cutanee' },
  { value: 'ocular', label: 'Oculaire' },
  { value: 'nasal', label: 'Nasal' },
  { value: 'autre', label: 'Autre' },
] as const;

export function getRouteLabel(v: string | null): string {
  if (!v) return '';
  return ADMINISTRATION_ROUTES.find((r) => r.value === v)?.label || v;
}

export function formatDate(s: string): string {
  return new Date(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function daysUntil(dateStr: string): number {
  const target = new Date(dateStr).getTime();
  const now = new Date().getTime();
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}