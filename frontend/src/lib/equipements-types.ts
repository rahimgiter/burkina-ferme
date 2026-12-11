export const EQUIPMENT_CATEGORIES = [
  { value: 'vehicule', label: 'Vehicule', icon: 'Car' },
  { value: 'tracteur', label: 'Tracteur', icon: 'Tractor' },
  { value: 'pompe', label: 'Pompe', icon: 'Droplet' },
  { value: 'couveuse', label: 'Couveuse', icon: 'Egg' },
  { value: 'mangeoire', label: 'Mangeoire', icon: 'Utensils' },
  { value: 'abreuvoir', label: 'Abreuvoir', icon: 'GlassWater' },
  { value: 'generateur', label: 'Generateur', icon: 'Zap' },
  { value: 'outillage', label: 'Outillage', icon: 'Wrench' },
  { value: 'informatique', label: 'Informatique', icon: 'Laptop' },
  { value: 'autre', label: 'Autre', icon: 'Box' },
] as const;

export function getCategoryMeta(v: string) {
  return EQUIPMENT_CATEGORIES.find((c) => c.value === v) || EQUIPMENT_CATEGORIES[EQUIPMENT_CATEGORIES.length - 1];
}

export const EQUIPMENT_STATUS = [
  { value: 'active', label: 'Operationnel', color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
  { value: 'maintenance', label: 'En maintenance', color: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
  { value: 'broken', label: 'En panne', color: 'bg-rose-100 text-rose-700', dot: 'bg-rose-500' },
  { value: 'retired', label: 'Retire', color: 'bg-stone-100 text-stone-600', dot: 'bg-stone-400' },
] as const;

export function getStatusMeta(v: string) {
  return EQUIPMENT_STATUS.find((s) => s.value === v) || EQUIPMENT_STATUS[0];
}

export const MAINTENANCE_TYPES = [
  { value: 'preventive', label: 'Preventive', color: 'bg-blue-100 text-blue-700' },
  { value: 'corrective', label: 'Corrective (panne)', color: 'bg-rose-100 text-rose-700' },
  { value: 'inspection', label: 'Inspection', color: 'bg-violet-100 text-violet-700' },
] as const;

export function getMaintenanceTypeLabel(v: string): string {
  return MAINTENANCE_TYPES.find((t) => t.value === v)?.label || v;
}

export function formatDate(s: string): string {
  return new Date(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatXOF(n: number | null): string {
  if (n === null || n === undefined) return '—';
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n) + ' FCFA';
}

export function daysUntil(dateStr: string): number {
  const target = new Date(dateStr).getTime();
  const now = new Date().getTime();
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}