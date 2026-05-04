export type AgendaEventType =
  | 'AUDIENCE'
  | 'RENDEZ_VOUS_CLIENT'
  | 'REUNION_INTERNE'
  | 'DEPOT_DOSSIER'
  | 'EXPERTISE'
  | 'AUTRE';

export type PriorityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type AgendaStatus =
  | 'PLANIFIE'
  | 'TERMINE'
  | 'ANNULE'
  | 'EN_RETARD';

export interface AgendaEvent {
  id?: number;
  dossierId?: number | null;
  dossierReference?: string | null;
  title: string;
  description?: string;
  eventType: AgendaEventType;
  startAt: string;
  endAt: string;
  location?: string;
  audienceNumber?: string;
  priority: PriorityLevel;
  status?: AgendaStatus;
  reminderMinutesBefore?: number | null;
}