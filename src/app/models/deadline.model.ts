export type { PriorityLevel } from './agenda.model';
import type { PriorityLevel } from './agenda.model';

export type DeadlineType =
  | 'APPEL'
  | 'CASSATION'
  | 'CONCLUSIONS'
  | 'SIGNIFICATION'
  | 'DEPOT_PIECES'
  | 'PAIEMENT'
  | 'AUTRE';

export type DeadlineStatus = 'A_FAIRE' | 'FAIT' | 'EN_RETARD' | 'ANNULE';

export interface ProceduralDeadline {
  id?: number;
  dossierId: number;
  dossierReference?: string;
  title: string;
  description?: string;
  deadlineType: DeadlineType;
  dueDate: string;
  priority: PriorityLevel;
  status?: DeadlineStatus;
  legalReference?: string;
  remindAt?: string | null;
  autoPeriodicReminder?: boolean;
}