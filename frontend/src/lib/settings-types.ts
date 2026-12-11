export const USER_ROLES = [
  { value: 'owner', label: 'Proprietaire', color: 'bg-emerald-100 text-emerald-700' },
  { value: 'admin', label: 'Administrateur', color: 'bg-blue-100 text-blue-700' },
  { value: 'site_manager', label: 'Responsable de site', color: 'bg-violet-100 text-violet-700' },
  { value: 'veterinarian', label: 'Veterinaire', color: 'bg-rose-100 text-rose-700' },
  { value: 'cashier', label: 'Caissier', color: 'bg-amber-100 text-amber-700' },
  { value: 'warehouse_keeper', label: 'Magasinier', color: 'bg-teal-100 text-teal-700' },
  { value: 'employee', label: 'Employe', color: 'bg-stone-100 text-stone-700' },
] as const;

export function getRoleMeta(v: string) {
  return USER_ROLES.find((r) => r.value === v) || USER_ROLES[USER_ROLES.length - 1];
}

export function formatDate(s: string | null): string {
  if (!s) return '—';
  return new Date(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}