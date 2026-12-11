export const SITE_TYPES = [
  { value: 'poultry', label: 'Poulailler', icon: 'Bird', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  { value: 'plot', label: 'Parcelle', icon: 'Sprout', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  { value: 'warehouse', label: 'Magasin', icon: 'Warehouse', color: 'bg-violet-100 text-violet-700 border-violet-200' },
  { value: 'building', label: 'Batiment', icon: 'Building2', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  { value: 'pond', label: 'Bassin', icon: 'Waves', color: 'bg-cyan-100 text-cyan-700 border-cyan-200' },
  { value: 'apiary', label: 'Rucher', icon: 'Hexagon', color: 'bg-orange-100 text-orange-700 border-orange-200' },
] as const;

export type SiteTypeValue = typeof SITE_TYPES[number]['value'];

export function getSiteTypeMeta(type: string) {
  return SITE_TYPES.find((t) => t.value === type) || SITE_TYPES[0];
}