import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TaskDashboardService } from '../../services/task-dashboard.service';

type AgendaEventType =
  | 'AUDIENCE'
  | 'RENDEZ_VOUS_CLIENT'
  | 'REUNION_INTERNE'
  | 'DEPOT_DOSSIER'
  | 'EXPERTISE'
  | 'AUTRE';

type PriorityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

type DeadlineType =
  | 'APPEL'
  | 'CASSATION'
  | 'CONCLUSIONS'
  | 'SIGNIFICATION'
  | 'DEPOT_PIECES'
  | 'PAIEMENT'
  | 'AUTRE';

type ReminderType =
  | 'AGENDA_BEFORE_EVENT'
  | 'DEADLINE_UPCOMING'
  | 'DEADLINE_OVERDUE'
  | 'PERIODIC_FOLLOWUP';

interface AgendaEvent {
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
  status?: string;
  reminderMinutesBefore?: number | null;
}

interface ProceduralDeadline {
  id?: number;
  dossierId: number;
  dossierReference?: string;
  title: string;
  description?: string;
  deadlineType: DeadlineType;
  dueDate: string;
  priority: PriorityLevel;
  status?: string;
  legalReference?: string;
  remindAt?: string | null;
  autoPeriodicReminder?: boolean;
}

interface ReminderNotification {
  id: number;
  dossierId?: number | null;
  dossierReference?: string | null;
  title: string;
  message: string;
  reminderType: ReminderType;
  status: string;
  scheduledFor: string;
  sentAt?: string | null;
}

interface TaskDashboard {
  todayCount: number;
  weekCount: number;
  overdueCount: number;
  reminderCount: number;
  todayAgendaCount: number;
  todayDeadlineCount: number;
  todayAgendaEvents: AgendaEvent[];
  todayDeadlines: ProceduralDeadline[];
  weekDeadlines: ProceduralDeadline[];
  overdueDeadlines: ProceduralDeadline[];
  pendingReminders: ReminderNotification[];
}

type DashboardSection = 'today-agenda' | 'today-deadline' | 'week-deadline' | 'overdue-deadline';

@Component({
  selector: 'app-task-dashboard-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-full bg-slate-100 p-4 lg:p-8">
      <div class="mx-auto max-w-7xl">

        <div
          *ngIf="toastReminder"
          class="fixed right-6 top-6 z-50 w-[380px] rounded-2xl border border-amber-200 bg-white p-4 shadow-2xl"
        >
          <div class="flex items-start gap-3">
            <div class="mt-1 text-2xl">🔔</div>

            <div class="min-w-0 flex-1">
              <p class="text-sm font-black text-slate-900">Nouveau rappel</p>
              <p class="mt-1 text-sm font-semibold text-slate-800">{{ toastReminder.title }}</p>
              <p class="mt-2 text-xs leading-5 text-slate-600">{{ toastReminder.message }}</p>
            </div>

            <button
              (click)="closeToast()"
              class="rounded-full bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600"
            >
              ✕
            </button>
          </div>
        </div>

        <div
          *ngIf="loading && !initialLoaded"
          class="rounded-[28px] border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm"
        >
          Chargement du tableau de bord...
        </div>

        <div *ngIf="initialLoaded" class="space-y-6">

          <section class="overflow-hidden rounded-[32px] bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-900 text-white shadow-2xl">
            <div class="grid gap-6 p-6 lg:grid-cols-[1.55fr_0.85fr] lg:p-8">
              <div>
                <div class="mb-4 flex flex-wrap items-center gap-3">
                  <span class="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-4 py-1.5 text-xs font-bold text-emerald-100 ring-1 ring-emerald-300/20">
                    <span>🧠</span>
                    <span>Tableau de bord intelligent</span>
                  </span>

                  <span class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-slate-200">
                    <span>⚖️</span>
                    <span>Organisation du cabinet</span>
                  </span>
                </div>

                <h1 class="text-3xl font-black tracking-tight text-white lg:text-5xl">
                  Agenda, délais et rappels
                </h1>

                <p class="mt-3 max-w-3xl text-sm text-slate-200 lg:text-base">
                  Une vue centralisée et moderne pour prioriser les audiences, surveiller les échéances procédurales et réduire le risque d’oubli.
                </p>

                <div class="mt-5 flex flex-wrap gap-3">
                  <span class="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-200">
                    ☀️ Aujourd’hui
                  </span>
                  <span class="rounded-2xl border border-amber-400/20 bg-amber-400/10 px-4 py-2 text-sm font-medium text-amber-200">
                    🗓️ Semaine
                  </span>
                  <span class="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-2 text-sm font-medium text-rose-200">
                    🚨 En retard
                  </span>
                  <span class="rounded-2xl border border-fuchsia-400/20 bg-fuchsia-400/10 px-4 py-2 text-sm font-medium text-fuchsia-200">
                    🔔 Rappels
                  </span>
                </div>
              </div>

              <div class="rounded-[28px] border border-white/10 bg-white/5 p-5 backdrop-blur">
                <div class="flex items-center justify-between gap-3">
                  <p class="text-sm font-bold uppercase tracking-[0.22em] text-slate-300">
                    📊 Résumé opérationnel
                  </p>

                  <span
                    *ngIf="isRefreshing"
                    class="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold text-slate-200"
                  >
                    Actualisation...
                  </span>
                </div>

                <div class="mt-4 grid gap-3 sm:grid-cols-2">
                  <div class="rounded-2xl bg-white/5 p-4">
                    <p class="text-xs text-slate-300">À faire aujourd’hui</p>
                    <p class="mt-2 text-2xl font-black text-white">{{ visibleTodayCount }}</p>
                  </div>

                  <div class="rounded-2xl bg-white/5 p-4">
                    <p class="text-xs text-slate-300">Cette semaine</p>
                    <p class="mt-2 text-2xl font-black text-white">{{ visibleWeekDeadlines.length }}</p>
                  </div>

                  <div class="rounded-2xl bg-rose-50/10 p-4">
                    <p class="text-sm font-semibold text-rose-200">🚨 Retards</p>
                    <p class="mt-2 text-3xl font-black text-white">{{ visibleOverdueDeadlines.length }}</p>
                  </div>

                  <div class="rounded-2xl bg-cyan-400/10 p-4">
                    <p class="text-sm font-semibold text-cyan-200">🔔 Rappels</p>
                    <p class="mt-2 text-3xl font-black text-white">{{ dashboard.reminderCount }}</p>
                  </div>
                </div>

                <div class="mt-4 flex flex-wrap gap-3">
                  <button
                    (click)="loadDashboard(true)"
                    class="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-300/30 transition hover:bg-indigo-700"
                  >
                    <span>🔄</span>
                    <span>Actualiser</span>
                  </button>

                  <button
                    (click)="resetCardState()"
                    class="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/15"
                  >
                    <span>♻️</span>
                    <span>Réinitialiser vues / masques</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          <div class="grid gap-6 md:grid-cols-3">
            <a
              routerLink="/agenda"
              class="group rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div class="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-2xl">📅</div>
              <h2 class="text-xl font-black text-slate-900">Agenda</h2>
              <p class="mt-2 text-sm leading-6 text-slate-500">Gérer les audiences, rendez-vous et événements du cabinet.</p>
              <div class="mt-4 inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700">
                <span>Ouvrir</span>
                <span>→</span>
              </div>
            </a>

            <a
              routerLink="/deadlines"
              class="group rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div class="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-2xl">⏳</div>
              <h2 class="text-xl font-black text-slate-900">Délais</h2>
              <p class="mt-2 text-sm leading-6 text-slate-500">Suivre les échéances procédurales et éviter les retards.</p>
              <div class="mt-4 inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700">
                <span>Ouvrir</span>
                <span>→</span>
              </div>
            </a>

            <button
              type="button"
              (click)="toggleReminderPanel()"
              class="text-left rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div class="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-fuchsia-100 text-2xl relative">
                🔔
                <span
                  *ngIf="dashboard.pendingReminders.length > 0"
                  class="absolute -right-2 -top-2 inline-flex h-6 min-w-[24px] items-center justify-center rounded-full bg-amber-400 px-1 text-[11px] font-black text-slate-900"
                >
                  {{ dashboard.pendingReminders.length }}
                </span>
              </div>

              <h2 class="text-xl font-black text-slate-900">Rappels automatiques</h2>
              <p class="mt-2 text-sm leading-6 text-slate-500">
                Clique pour voir les notifications actives et les marquer comme lues.
              </p>

              <div class="mt-4 inline-flex items-center gap-2 rounded-full bg-fuchsia-100 px-4 py-2 text-xs font-bold text-fuchsia-700">
                {{ dashboard.pendingReminders.length }} actif(s)
              </div>
            </button>
          </div>

          <div class="grid gap-6 xl:grid-cols-[1.1fr_1.1fr_0.9fr]">
            <section class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
              <div class="mb-5">
                <h2 class="text-2xl font-black text-slate-900">☀️ À faire aujourd’hui</h2>
                <p class="text-sm text-slate-500">Événements et délais du jour.</p>
              </div>

              <div class="space-y-3">
                <div
                  *ngFor="let event of visibleTodayAgendaEvents"
                  class="rounded-2xl border p-4 transition"
                  [ngClass]="isViewed('today-agenda', event) ? 'border-slate-200 bg-slate-50 opacity-70' : 'border-slate-100 bg-slate-50'"
                >
                  <div class="mb-3 flex items-center justify-between gap-2">
                    <span
                      *ngIf="isViewed('today-agenda', event)"
                      class="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700"
                    >
                      ✓ Vu
                    </span>

                    <div class="ml-auto flex items-center gap-2">
                      <button
                        type="button"
                        (click)="markAsViewed('today-agenda', event)"
                        class="rounded-full bg-sky-100 px-3 py-1 text-[11px] font-bold text-sky-700"
                      >
                        Marquer vu
                      </button>
                      <button
                        type="button"
                        (click)="hideItem('today-agenda', event)"
                        class="rounded-full bg-slate-200 px-3 py-1 text-[11px] font-bold text-slate-700"
                      >
                        Retirer
                      </button>
                    </div>
                  </div>

                  <div class="flex items-start justify-between gap-3">
                    <div class="min-w-0">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="rounded-full px-2.5 py-1 text-[11px] font-bold" [ngClass]="agendaTypeBadgeClass(event.eventType)">
                          {{ agendaTypeLabel(event.eventType) }}
                        </span>
                        <p class="text-sm font-bold text-slate-900">{{ event.title }}</p>
                      </div>

                      <p class="mt-2 text-xs text-slate-500">{{ event.startAt | date:'dd/MM/yyyy HH:mm' }}</p>
                      <p *ngIf="event.dossierReference" class="mt-2 text-xs text-indigo-600">📁 {{ event.dossierReference }}</p>
                    </div>

                    <span class="rounded-full px-3 py-1 text-[11px] font-bold" [ngClass]="priorityBadgeClass(event.priority)">
                      {{ priorityLabel(event.priority) }}
                    </span>
                  </div>
                </div>

                <div
                  *ngFor="let deadline of visibleTodayDeadlines"
                  class="rounded-2xl border p-4 transition"
                  [ngClass]="isViewed('today-deadline', deadline) ? 'border-amber-200 bg-amber-50 opacity-70' : 'border-amber-200 bg-amber-50'"
                >
                  <div class="mb-3 flex items-center justify-between gap-2">
                    <span
                      *ngIf="isViewed('today-deadline', deadline)"
                      class="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700"
                    >
                      ✓ Vu
                    </span>

                    <div class="ml-auto flex items-center gap-2">
                      <button
                        type="button"
                        (click)="markAsViewed('today-deadline', deadline)"
                        class="rounded-full bg-sky-100 px-3 py-1 text-[11px] font-bold text-sky-700"
                      >
                        Marquer vu
                      </button>
                      <button
                        type="button"
                        (click)="hideItem('today-deadline', deadline)"
                        class="rounded-full bg-slate-200 px-3 py-1 text-[11px] font-bold text-slate-700"
                      >
                        Retirer
                      </button>
                    </div>
                  </div>

                  <div class="flex items-start justify-between gap-3">
                    <div class="min-w-0">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="rounded-full px-2.5 py-1 text-[11px] font-bold" [ngClass]="deadlineTypeBadgeClass(deadline.deadlineType)">
                          {{ deadlineTypeLabel(deadline.deadlineType) }}
                        </span>
                        <p class="text-sm font-bold text-slate-900">{{ deadline.title }}</p>
                      </div>

                      <p class="mt-2 text-xs text-slate-500">{{ deadline.dueDate | date:'dd/MM/yyyy HH:mm' }}</p>
                      <p *ngIf="deadline.dossierReference" class="mt-2 text-xs text-indigo-600">📁 {{ deadline.dossierReference }}</p>
                    </div>

                    <span class="rounded-full px-3 py-1 text-[11px] font-bold" [ngClass]="priorityBadgeClass(deadline.priority)">
                      {{ priorityLabel(deadline.priority) }}
                    </span>
                  </div>
                </div>

                <div *ngIf="visibleTodayCount === 0" class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
                  Rien de prévu aujourd’hui.
                </div>
              </div>
            </section>

            <section class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
              <div class="mb-5">
                <h2 class="text-2xl font-black text-slate-900">🗓️ Cette semaine</h2>
              </div>

              <div class="space-y-3">
                <div
                  *ngFor="let item of visibleWeekDeadlines"
                  class="rounded-2xl border p-4 transition"
                  [ngClass]="isViewed('week-deadline', item) ? 'border-slate-200 bg-slate-50 opacity-70' : 'border-slate-100 bg-slate-50'"
                >
                  <div class="mb-3 flex items-center justify-between gap-2">
                    <span
                      *ngIf="isViewed('week-deadline', item)"
                      class="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700"
                    >
                      ✓ Vu
                    </span>

                    <div class="ml-auto flex items-center gap-2">
                      <button
                        type="button"
                        (click)="markAsViewed('week-deadline', item)"
                        class="rounded-full bg-sky-100 px-3 py-1 text-[11px] font-bold text-sky-700"
                      >
                        Marquer vu
                      </button>
                      <button
                        type="button"
                        (click)="hideItem('week-deadline', item)"
                        class="rounded-full bg-slate-200 px-3 py-1 text-[11px] font-bold text-slate-700"
                      >
                        Masquer
                      </button>
                    </div>
                  </div>

                  <div class="flex items-start justify-between gap-3">
                    <div class="min-w-0">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="rounded-full px-2.5 py-1 text-[11px] font-bold" [ngClass]="deadlineTypeBadgeClass(item.deadlineType)">
                          {{ deadlineTypeLabel(item.deadlineType) }}
                        </span>
                        <p class="text-sm font-bold text-slate-900">{{ item.title }}</p>
                      </div>

                      <p class="mt-2 text-xs text-slate-500">{{ item.dueDate | date:'dd/MM/yyyy HH:mm' }}</p>
                      <p *ngIf="item.dossierReference" class="mt-2 text-xs text-indigo-600">📁 {{ item.dossierReference }}</p>
                    </div>

                    <span class="rounded-full px-3 py-1 text-[11px] font-bold" [ngClass]="priorityBadgeClass(item.priority)">
                      {{ priorityLabel(item.priority) }}
                    </span>
                  </div>
                </div>

                <div *ngIf="visibleWeekDeadlines.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
                  Aucun délai prévu cette semaine.
                </div>
              </div>
            </section>

            <section class="rounded-[28px] border border-rose-200 bg-white p-6 shadow-sm">
              <div class="mb-5">
                <h2 class="text-2xl font-black text-rose-700">🚨 En retard</h2>
              </div>

              <div class="space-y-3">
                <div
                  *ngFor="let item of visibleOverdueDeadlines"
                  class="rounded-2xl border p-4 transition"
                  [ngClass]="isViewed('overdue-deadline', item) ? 'border-rose-200 bg-rose-50 opacity-70' : 'border-rose-200 bg-rose-50'"
                >
                  <div class="mb-3 flex items-center justify-between gap-2">
                    <span
                      *ngIf="isViewed('overdue-deadline', item)"
                      class="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700"
                    >
                      ✓ Vu
                    </span>

                    <div class="ml-auto flex items-center gap-2">
                      <button
                        type="button"
                        (click)="markAsViewed('overdue-deadline', item)"
                        class="rounded-full bg-sky-100 px-3 py-1 text-[11px] font-bold text-sky-700"
                      >
                        Marquer vu
                      </button>
                      <button
                        type="button"
                        (click)="hideItem('overdue-deadline', item)"
                        class="rounded-full bg-slate-200 px-3 py-1 text-[11px] font-bold text-slate-700"
                      >
                        Masquer
                      </button>
                    </div>
                  </div>

                  <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-bold text-rose-700">
                        🚨 Retard
                      </span>
                      <p class="text-sm font-bold text-slate-900">{{ item.title }}</p>
                    </div>

                    <p class="mt-2 text-xs text-slate-500">Échéance : {{ item.dueDate | date:'dd/MM/yyyy HH:mm' }}</p>
                    <p *ngIf="item.dossierReference" class="mt-2 text-xs text-rose-600">📁 {{ item.dossierReference }}</p>
                  </div>
                </div>

                <div *ngIf="visibleOverdueDeadlines.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
                  Aucun délai en retard ✅
                </div>
              </div>
            </section>
          </div>

          <section
            *ngIf="reminderPanelOpen"
            class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 class="text-2xl font-black text-slate-900">🔔 Notifications de rappels</h2>
                <p class="text-sm text-slate-500">Clique sur “Marquer comme lu” pour retirer la notification.</p>
              </div>

              <div class="flex items-center gap-2">
                <button
                  (click)="requestNotificationPermission()"
                  class="rounded-full bg-fuchsia-100 px-4 py-2 text-xs font-bold text-fuchsia-700"
                >
                  Activer notifications
                </button>

                <button
                  (click)="reminderPanelOpen = false"
                  class="rounded-full bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700"
                >
                  Fermer
                </button>
              </div>
            </div>

            <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <div *ngFor="let reminder of dashboard.pendingReminders" class="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <div class="min-w-0">
                  <div class="flex items-center justify-between gap-3">
                    <span class="rounded-full px-2.5 py-1 text-[11px] font-bold" [ngClass]="reminderBadgeClass(reminder.reminderType)">
                      {{ reminderTypeLabel(reminder.reminderType) }}
                    </span>

                    <button
                      (click)="markReminderAsRead(reminder.id)"
                      class="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-700"
                    >
                      Marquer comme lu
                    </button>
                  </div>

                  <p class="mt-3 text-sm font-bold text-slate-900">{{ reminder.title }}</p>
                  <p class="mt-2 text-xs text-slate-500">{{ reminder.scheduledFor | date:'dd/MM/yyyy HH:mm' }}</p>
                  <p class="mt-2 text-sm leading-6 text-slate-700">{{ reminder.message }}</p>
                  <p *ngIf="reminder.dossierReference" class="mt-2 text-xs text-indigo-600">📁 {{ reminder.dossierReference }}</p>
                </div>
              </div>

              <div *ngIf="dashboard.pendingReminders.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500 md:col-span-2 xl:col-span-3">
                Aucun rappel en attente pour le moment.
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  `
})
export class TaskDashboardPageComponent implements OnInit, OnDestroy {
  private readonly taskDashboardService = inject(TaskDashboardService);

  private readonly viewedStorageKey = 'task-dashboard-viewed-cards';
  private readonly hiddenStorageKey = 'task-dashboard-hidden-cards';

  loading = true;
  initialLoaded = false;
  isRefreshing = false;

  private readonly audio = new Audio('assets/sounds/notification.mp3');
  private refreshTimer: ReturnType<typeof setInterval> | null = null;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;
  private initializedReminders = false;

  viewedKeys = new Set<string>();
  hiddenKeys = new Set<string>();

  toastReminder: ReminderNotification | null = null;
  reminderPanelOpen = false;

  dashboard: TaskDashboard = this.emptyDashboard();

  ngOnInit(): void {
    this.restoreState();
    this.audio.load();
    this.loadDashboard(false);
    this.refreshTimer = setInterval(() => this.loadDashboard(false), 30000);
  }

  ngOnDestroy(): void {
    if (this.refreshTimer) clearInterval(this.refreshTimer);
    if (this.toastTimer) clearTimeout(this.toastTimer);
  }

  get visibleTodayAgendaEvents(): AgendaEvent[] {
    return this.dashboard.todayAgendaEvents.filter(item => !this.hiddenKeys.has(this.buildKey('today-agenda', item)));
  }

  get visibleTodayDeadlines(): ProceduralDeadline[] {
    return this.dashboard.todayDeadlines.filter(item => !this.hiddenKeys.has(this.buildKey('today-deadline', item)));
  }

  get visibleWeekDeadlines(): ProceduralDeadline[] {
    return this.dashboard.weekDeadlines.filter(item => !this.hiddenKeys.has(this.buildKey('week-deadline', item)));
  }

  get visibleOverdueDeadlines(): ProceduralDeadline[] {
    return this.dashboard.overdueDeadlines.filter(item => !this.hiddenKeys.has(this.buildKey('overdue-deadline', item)));
  }

  get visibleTodayCount(): number {
    return this.visibleTodayAgendaEvents.length + this.visibleTodayDeadlines.length;
  }

  private emptyDashboard(): TaskDashboard {
    return {
      todayCount: 0,
      weekCount: 0,
      overdueCount: 0,
      reminderCount: 0,
      todayAgendaCount: 0,
      todayDeadlineCount: 0,
      todayAgendaEvents: [],
      todayDeadlines: [],
      weekDeadlines: [],
      overdueDeadlines: [],
      pendingReminders: []
    };
  }

  loadDashboard(manual = false): void {
    if (!this.initialLoaded) {
      this.loading = true;
    } else {
      this.isRefreshing = true;
    }

    this.taskDashboardService.getDashboard().subscribe({
      next: (data: Partial<TaskDashboard> | null) => {
        const nextDashboard: TaskDashboard = {
          ...this.emptyDashboard(),
          ...(data ?? {}),
          todayAgendaEvents: data?.todayAgendaEvents ?? [],
          todayDeadlines: data?.todayDeadlines ?? [],
          weekDeadlines: data?.weekDeadlines ?? [],
          overdueDeadlines: data?.overdueDeadlines ?? [],
          pendingReminders: data?.pendingReminders ?? []
        };

        this.handleReminderNotifications(nextDashboard.pendingReminders, manual);
        this.dashboard = nextDashboard;
        this.loading = false;
        this.isRefreshing = false;
        this.initialLoaded = true;
      },
      error: (err: unknown) => {
        console.error('Erreur chargement dashboard', err);
        this.loading = false;
        this.isRefreshing = false;
        this.initialLoaded = true;
      }
    });
  }

  toggleReminderPanel(): void {
    this.reminderPanelOpen = !this.reminderPanelOpen;
  }

  private buildKey(section: DashboardSection, item: AgendaEvent | ProceduralDeadline): string {
    if ('startAt' in item) {
      return `${section}-${item.id ?? 'no-id'}-${item.title}-${item.startAt}`;
    }
    return `${section}-${item.id ?? 'no-id'}-${item.title}-${item.dueDate}`;
  }

  private restoreState(): void {
    this.viewedKeys = new Set(this.readArray(this.viewedStorageKey));
    this.hiddenKeys = new Set(this.readArray(this.hiddenStorageKey));
  }

  private readArray(key: string): string[] {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as string[];
    } catch {
      return [];
    }
  }

  private persistState(): void {
    localStorage.setItem(this.viewedStorageKey, JSON.stringify([...this.viewedKeys]));
    localStorage.setItem(this.hiddenStorageKey, JSON.stringify([...this.hiddenKeys]));
  }

  isViewed(section: DashboardSection, item: AgendaEvent | ProceduralDeadline): boolean {
    return this.viewedKeys.has(this.buildKey(section, item));
  }

  markAsViewed(section: DashboardSection, item: AgendaEvent | ProceduralDeadline): void {
    this.viewedKeys.add(this.buildKey(section, item));
    this.persistState();
  }

  hideItem(section: DashboardSection, item: AgendaEvent | ProceduralDeadline): void {
    this.hiddenKeys.add(this.buildKey(section, item));
    this.persistState();
  }

  resetCardState(): void {
    this.viewedKeys.clear();
    this.hiddenKeys.clear();
    this.persistState();
  }

  private getStoredNotifiedIds(): number[] {
    const raw = localStorage.getItem('notifiedReminderIds');
    if (!raw) return [];

    try {
      return JSON.parse(raw) as number[];
    } catch {
      return [];
    }
  }

  private saveStoredNotifiedIds(ids: number[]): void {
    localStorage.setItem('notifiedReminderIds', JSON.stringify(ids));
  }

  private handleReminderNotifications(reminders: ReminderNotification[], manual: boolean): void {
    const storedIds = new Set(this.getStoredNotifiedIds());

    if (!this.initializedReminders) {
      this.saveStoredNotifiedIds(reminders.map(r => r.id));
      this.initializedReminders = true;
      return;
    }

    const newReminders = reminders.filter(r => !storedIds.has(r.id));

    if (!manual && newReminders.length > 0) {
      const newest = newReminders[0];

      this.playReminderSoundOnce();
      this.showBrowserNotification(newest);
      this.showModernToast(newest);

      newReminders.forEach(r => storedIds.add(r.id));
      this.saveStoredNotifiedIds([...storedIds]);
    }
  }

  markReminderAsRead(reminderId: number): void {
    this.taskDashboardService.markReminderAsRead(reminderId).subscribe({
      next: () => {
        this.dashboard.pendingReminders =
          this.dashboard.pendingReminders.filter(r => r.id !== reminderId);

        this.dashboard.reminderCount = this.dashboard.pendingReminders.length;

        if (this.toastReminder?.id === reminderId) {
          this.toastReminder = null;
        }
      },
      error: (err: unknown) => {
        console.error('Erreur marquage rappel comme lu', err);
      }
    });
  }

  requestNotificationPermission(): void {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }

  private playReminderSoundOnce(): void {
    this.audio.currentTime = 0;
    this.audio.play().catch(() => {
      console.warn('Lecture audio bloquée par le navigateur.');
    });
  }

  private showBrowserNotification(reminder: ReminderNotification): void {
    if (!('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    new Notification(reminder.title, {
      body: reminder.message
    });
  }

  private showModernToast(reminder: ReminderNotification): void {
    this.toastReminder = reminder;

    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }

    this.toastTimer = setTimeout(() => {
      this.toastReminder = null;
    }, 6000);
  }

  closeToast(): void {
    this.toastReminder = null;

    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
  }

  priorityLabel(priority?: PriorityLevel): string {
    switch (priority) {
      case 'CRITICAL': return 'Critique';
      case 'HIGH': return 'Haute';
      case 'MEDIUM': return 'Moyenne';
      default: return 'Faible';
    }
  }

  priorityBadgeClass(priority?: PriorityLevel): string {
    switch (priority) {
      case 'CRITICAL': return 'bg-rose-100 text-rose-700';
      case 'HIGH': return 'bg-amber-100 text-amber-700';
      case 'MEDIUM': return 'bg-sky-100 text-sky-700';
      default: return 'bg-emerald-100 text-emerald-700';
    }
  }

  agendaTypeLabel(type?: AgendaEventType): string {
    switch (type) {
      case 'AUDIENCE': return '⚖️ Audience';
      case 'RENDEZ_VOUS_CLIENT': return '🤝 Client';
      case 'REUNION_INTERNE': return '🧠 Réunion';
      case 'DEPOT_DOSSIER': return '📁 Dépôt';
      case 'EXPERTISE': return '🔎 Expertise';
      default: return '✨ Autre';
    }
  }

  agendaTypeBadgeClass(type?: AgendaEventType): string {
    switch (type) {
      case 'AUDIENCE': return 'bg-indigo-100 text-indigo-700';
      case 'RENDEZ_VOUS_CLIENT': return 'bg-cyan-100 text-cyan-700';
      case 'REUNION_INTERNE': return 'bg-fuchsia-100 text-fuchsia-700';
      case 'DEPOT_DOSSIER': return 'bg-emerald-100 text-emerald-700';
      case 'EXPERTISE': return 'bg-amber-100 text-amber-700';
      default: return 'bg-slate-200 text-slate-700';
    }
  }

  deadlineTypeLabel(type?: DeadlineType): string {
    switch (type) {
      case 'APPEL': return '⚖️ Appel';
      case 'CASSATION': return '🏛️ Cassation';
      case 'CONCLUSIONS': return '📝 Conclusions';
      case 'SIGNIFICATION': return '📨 Signification';
      case 'DEPOT_PIECES': return '📎 Dépôt pièces';
      case 'PAIEMENT': return '💳 Paiement';
      default: return '✨ Autre';
    }
  }

  deadlineTypeBadgeClass(type?: DeadlineType): string {
    switch (type) {
      case 'APPEL': return 'bg-indigo-100 text-indigo-700';
      case 'CASSATION': return 'bg-slate-200 text-slate-700';
      case 'CONCLUSIONS': return 'bg-sky-100 text-sky-700';
      case 'SIGNIFICATION': return 'bg-fuchsia-100 text-fuchsia-700';
      case 'DEPOT_PIECES': return 'bg-emerald-100 text-emerald-700';
      case 'PAIEMENT': return 'bg-amber-100 text-amber-700';
      default: return 'bg-slate-200 text-slate-700';
    }
  }

  reminderTypeLabel(type?: ReminderType): string {
    switch (type) {
      case 'AGENDA_BEFORE_EVENT': return '📅 Avant événement';
      case 'DEADLINE_UPCOMING': return '⏳ Échéance proche';
      case 'DEADLINE_OVERDUE': return '🚨 Retard';
      case 'PERIODIC_FOLLOWUP': return '🔁 Périodique';
      default: return '🔔 Rappel';
    }
  }

  reminderBadgeClass(type?: ReminderType): string {
    switch (type) {
      case 'AGENDA_BEFORE_EVENT': return 'bg-indigo-100 text-indigo-700';
      case 'DEADLINE_UPCOMING': return 'bg-amber-100 text-amber-700';
      case 'DEADLINE_OVERDUE': return 'bg-rose-100 text-rose-700';
      case 'PERIODIC_FOLLOWUP': return 'bg-cyan-100 text-cyan-700';
      default: return 'bg-slate-200 text-slate-700';
    }
  }
}