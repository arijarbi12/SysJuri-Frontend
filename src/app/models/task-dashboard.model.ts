import { AgendaEvent } from './agenda.model';
import { ProceduralDeadline } from './deadline.model';
import { ReminderNotification } from './reminder.model';

export interface TaskDashboard {
  todayEvents: AgendaEvent[];
  todayDeadlines: ProceduralDeadline[];
  weekDeadlines: ProceduralDeadline[];
  overdueDeadlines: ProceduralDeadline[];
  pendingReminders: ReminderNotification[];
}