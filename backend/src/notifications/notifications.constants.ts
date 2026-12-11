export const NOTIFICATION_TYPES = {
  LOW_STOCK: 'low_stock',
  VACCINATION_DUE: 'vaccination_due',
  VACCINATION_OVERDUE: 'vaccination_overdue',
  HATCHING_DUE: 'hatching_due',
  MAINTENANCE_DUE: 'maintenance_due',
  MAINTENANCE_OVERDUE: 'maintenance_overdue',
  OVERDUE_INVOICE: 'overdue_invoice',
  WITHDRAWAL_ACTIVE: 'withdrawal_active',
  TASK_OVERDUE: 'task_overdue',
} as const;

export const NOTIFICATION_PRIORITIES = ['info', 'warning', 'danger'] as const;

export type NotificationPriority = (typeof NOTIFICATION_PRIORITIES)[number];