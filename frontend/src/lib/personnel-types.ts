export const EMPLOYEE_POSITIONS = [
  { value: 'responsable', label: 'Responsable' },
  { value: 'veterinaire', label: 'Veterinaire' },
  { value: 'technicien', label: 'Technicien' },
  { value: 'magasinier', label: 'Magasinier' },
  { value: 'caissier', label: 'Caissier' },
  { value: 'ouvrier', label: 'Ouvrier' },
  { value: 'gardien', label: 'Gardien' },
  { value: 'autre', label: 'Autre' },
] as const;

export function getPositionLabel(v: string): string {
  return EMPLOYEE_POSITIONS.find((p) => p.value === v)?.label || v;
}

export const EMPLOYEE_STATUS = [
  { value: 'active', label: 'Actif', color: 'bg-emerald-100 text-emerald-700' },
  { value: 'inactive', label: 'Inactif', color: 'bg-stone-100 text-stone-600' },
  { value: 'on_leave', label: 'En conge', color: 'bg-amber-100 text-amber-700' },
] as const;

export function getEmployeeStatusMeta(v: string) {
  return EMPLOYEE_STATUS.find((s) => s.value === v) || EMPLOYEE_STATUS[0];
}

export const TASK_PRIORITIES = [
  { value: 'low', label: 'Basse', color: 'bg-stone-100 text-stone-600 border-stone-200', dot: 'bg-stone-400' },
  { value: 'medium', label: 'Moyenne', color: 'bg-blue-100 text-blue-700 border-blue-200', dot: 'bg-blue-500' },
  { value: 'high', label: 'Haute', color: 'bg-amber-100 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
  { value: 'urgent', label: 'Urgente', color: 'bg-rose-100 text-rose-700 border-rose-200', dot: 'bg-rose-500' },
] as const;

export function getPriorityMeta(v: string) {
  return TASK_PRIORITIES.find((p) => p.value === v) || TASK_PRIORITIES[0];
}

export const TASK_STATUSES = [
  { value: 'todo', label: 'A faire', color: 'bg-stone-100 text-stone-700', dot: 'bg-stone-500' },
  { value: 'in_progress', label: 'En cours', color: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
  { value: 'done', label: 'Terminee', color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
  { value: 'blocked', label: 'Bloquee', color: 'bg-rose-100 text-rose-700', dot: 'bg-rose-500' },
] as const;

export function getTaskStatusMeta(v: string) {
  return TASK_STATUSES.find((s) => s.value === v) || TASK_STATUSES[0];
}

export const TASK_RECURRENCE = [
  { value: 'none', label: 'Ponctuelle' },
  { value: 'daily', label: 'Quotidienne' },
  { value: 'weekly', label: 'Hebdomadaire' },
  { value: 'monthly', label: 'Mensuelle' },
] as const;

export function getRecurrenceLabel(v: string): string {
  return TASK_RECURRENCE.find((r) => r.value === v)?.label || v;
}

export function formatDate(s: string): string {
  return new Date(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function isOverdue(dueDate: string | null, status: string): boolean {
  if (!dueDate || status === 'done') return false;
  return new Date(dueDate) < new Date();
}