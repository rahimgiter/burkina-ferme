export const EMPLOYEE_STATUS = ['active', 'inactive', 'on_leave'] as const;
export const TASK_PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;
export const TASK_STATUSES = ['todo', 'in_progress', 'done', 'blocked'] as const;
export const TASK_RECURRENCE = ['none', 'daily', 'weekly', 'monthly'] as const;

export const EMPLOYEE_POSITIONS = [
  'responsable',
  'veterinaire',
  'technicien',
  'magasinier',
  'caissier',
  'ouvrier',
  'gardien',
  'autre',
] as const;