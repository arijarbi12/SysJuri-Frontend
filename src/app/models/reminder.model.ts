export type ReminderType =
  | 'AGENDA_BEFORE_EVENT'
  | 'DEADLINE_UPCOMING'
  | 'DEADLINE_OVERDUE'
  | 'PERIODIC_FOLLOWUP';

export type ReminderStatus = 'PENDING' | 'GENERATED' | 'SENT' | 'READ';

export interface ReminderNotification {
  id: number;
  dossierId?: number | null;
  dossierReference?: string | null;
  title: string;
  message: string;
  reminderType: ReminderType;
  status: ReminderStatus;
  scheduledFor: string;
  sentAt?: string | null;
}