import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AgendaService } from '../../services/agenda.service';
import {
  AgendaEvent,
  AgendaEventType,
  PriorityLevel
} from '../../models/agenda.model';

@Component({
  selector: 'app-agenda-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-full bg-slate-100 p-4 lg:p-8">
      <div class="mx-auto max-w-7xl space-y-6">

        <section class="overflow-hidden rounded-[32px] bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-900 text-white shadow-2xl">
          <div class="grid gap-6 p-6 lg:grid-cols-[1.45fr_0.95fr] lg:p-8">
            <div>
              <div class="mb-4 flex flex-wrap items-center gap-3">
                <span class="inline-flex items-center gap-2 rounded-full bg-indigo-400/15 px-4 py-1.5 text-xs font-bold text-indigo-100 ring-1 ring-indigo-300/20">
                  <span>📅</span>
                  <span>Agenda du cabinet</span>
                </span>

                <span class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-slate-200">
                  <span>⚖️</span>
                  <span>Planification intelligente</span>
                </span>
              </div>

              <h1 class="text-3xl font-black tracking-tight text-white lg:text-5xl">
                Gérer les audiences et événements
              </h1>

              <p class="mt-3 max-w-3xl text-sm text-slate-200 lg:text-base">
                Planifie les audiences, rendez-vous clients, réunions internes et événements importants du cabinet.
              </p>

              <div class="mt-5 flex flex-wrap gap-3">
                <span class="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-200">
                  ☀️ Aujourd’hui
                </span>
                <span class="rounded-2xl border border-amber-400/20 bg-amber-400/10 px-4 py-2 text-sm font-medium text-amber-200">
                  🗓️ Cette semaine
                </span>
                <span class="rounded-2xl border border-fuchsia-400/20 bg-fuchsia-400/10 px-4 py-2 text-sm font-medium text-fuchsia-200">
                  🔔 Rappels
                </span>
              </div>
            </div>

            <div class="rounded-[28px] border border-white/10 bg-white/5 p-5 backdrop-blur">
              <p class="text-sm font-bold uppercase tracking-[0.22em] text-slate-300">
                📊 Résumé agenda
              </p>

              <div class="mt-4 grid gap-3 sm:grid-cols-2">
                <div class="rounded-2xl bg-white/5 p-4">
                  <p class="text-xs text-slate-300">Événements aujourd’hui</p>
                  <p class="mt-2 text-2xl font-black text-white">{{ visibleTodayEvents.length }}</p>
                </div>

                <div class="rounded-2xl bg-white/5 p-4">
                  <p class="text-xs text-slate-300">Cette semaine</p>
                  <p class="mt-2 text-2xl font-black text-white">{{ visibleWeekEvents.length }}</p>
                </div>

                <div class="rounded-2xl bg-amber-50/10 p-4 sm:col-span-2">
                  <div class="mb-2 flex items-center justify-between">
                    <p class="text-sm font-semibold text-amber-200">⚡ Vue intelligente</p>
                    <span class="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-700 ring-1 ring-amber-200">
                      Active
                    </span>
                  </div>

                  <p class="text-xs leading-6 text-amber-100">
                    Les événements du jour et de la semaine sont centralisés pour faciliter la préparation du cabinet.
                  </p>
                </div>
              </div>

              <div class="mt-4 flex flex-wrap gap-3">
                <button
                  (click)="loadData()"
                  class="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-300/30 transition hover:bg-indigo-700"
                >
                  <span>🔄</span>
                  <span>Actualiser</span>
                </button>

                <a
                  routerLink="/task-dashboard"
                  class="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/15"
                >
                  <span>🧠</span>
                  <span>Dashboard</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <section class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div class="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 class="text-2xl font-black text-slate-900">➕ Ajouter un événement agenda</h2>
              <p class="text-sm text-slate-500">Audience, rendez-vous, réunion, dépôt dossier, expertise...</p>
            </div>

            <span class="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-4 py-2 text-xs font-bold text-indigo-700">
              <span>📌</span>
              <span>Création rapide</span>
            </span>
          </div>

          <div *ngIf="success" class="mb-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            ✅ {{ success }}
          </div>

          <div *ngIf="error" class="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
            ❌ {{ error }}
          </div>

          <form class="grid gap-4 md:grid-cols-2" (ngSubmit)="save()">
            <input
              [(ngModel)]="form.title"
              name="title"
              placeholder="Titre de l’événement"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400"
              required
            />

            <select
              [(ngModel)]="form.eventType"
              name="eventType"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400"
            >
              <option value="AUDIENCE">⚖️ Audience</option>
              <option value="RENDEZ_VOUS_CLIENT">🤝 Rendez-vous client</option>
              <option value="REUNION_INTERNE">🧠 Réunion interne</option>
              <option value="DEPOT_DOSSIER">📁 Dépôt dossier</option>
              <option value="EXPERTISE">🔎 Expertise</option>
              <option value="AUTRE">✨ Autre</option>
            </select>

            <input
              [(ngModel)]="form.startAt"
              name="startAt"
              type="datetime-local"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400"
              required
            />

            <input
              [(ngModel)]="form.endAt"
              name="endAt"
              type="datetime-local"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400"
              required
            />

            <input
              [(ngModel)]="form.location"
              name="location"
              placeholder="Lieu"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400"
            />

            <input
              [(ngModel)]="form.audienceNumber"
              name="audienceNumber"
              placeholder="N° audience"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400"
            />

            <input
              [(ngModel)]="form.dossierId"
              name="dossierId"
              type="number"
              placeholder="ID dossier (optionnel)"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400"
            />

            <select
              [(ngModel)]="form.priority"
              name="priority"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400"
            >
              <option value="LOW">🟢 Faible</option>
              <option value="MEDIUM">🔵 Moyenne</option>
              <option value="HIGH">🟠 Haute</option>
              <option value="CRITICAL">🔴 Critique</option>
            </select>

            <input
              [(ngModel)]="form.reminderMinutesBefore"
              name="reminderMinutesBefore"
              type="number"
              placeholder="Rappel avant (minutes)"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400"
            />

            <textarea
              [(ngModel)]="form.description"
              name="description"
              rows="4"
              placeholder="Description"
              class="md:col-span-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400"
            ></textarea>

            <div class="md:col-span-2 flex justify-end">
              <button
                type="submit"
                [disabled]="loading"
                class="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-800 disabled:opacity-50"
              >
                <span>➕</span>
                <span>{{ loading ? 'Enregistrement...' : 'Ajouter événement' }}</span>
              </button>
            </div>
          </form>
        </section>

        <div class="grid gap-6 lg:grid-cols-2">
          <section class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div class="mb-5">
              <h2 class="text-2xl font-black text-slate-900">☀️ Événements d’aujourd’hui</h2>
              <p class="text-sm text-slate-500">Ce qui doit être géré immédiatement.</p>
            </div>

            <div class="space-y-3">
              <div
                *ngFor="let event of visibleTodayEvents"
                class="rounded-2xl border p-4 transition"
                [ngClass]="isViewed('today', event) ? 'border-slate-200 bg-slate-50 opacity-70' : 'border-slate-100 bg-slate-50'"
              >
                <div class="mb-3 flex items-center justify-between gap-2">
                  <span
                    *ngIf="isViewed('today', event)"
                    class="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700"
                  >
                    ✓ Vu
                  </span>

                  <div class="ml-auto flex items-center gap-2">
                    <button
                      type="button"
                      (click)="markAsViewed('today', event)"
                      class="rounded-full bg-sky-100 px-3 py-1 text-[11px] font-bold text-sky-700"
                    >
                      Marquer vu
                    </button>
                    <button
                      type="button"
                      (click)="hideItem('today', event)"
                      class="rounded-full bg-slate-200 px-3 py-1 text-[11px] font-bold text-slate-700"
                    >
                      Masquer
                    </button>
                  </div>
                </div>

                <div class="flex items-start justify-between gap-3">
                  <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="rounded-full px-2.5 py-1 text-[11px] font-bold" [ngClass]="eventTypeBadgeClass(event.eventType)">
                        {{ eventTypeLabel(event.eventType) }}
                      </span>
                      <p class="text-sm font-bold text-slate-900">{{ event.title }}</p>
                    </div>

                    <p class="mt-2 text-xs text-slate-500">
                      {{ event.startAt | date:'dd/MM/yyyy HH:mm' }}
                      <span *ngIf="event.endAt"> → {{ event.endAt | date:'HH:mm' }}</span>
                    </p>

                    <p *ngIf="event.location" class="mt-2 text-xs text-slate-600">📍 {{ event.location }}</p>
                    <p *ngIf="event.dossierReference" class="mt-2 text-xs text-indigo-600">📁 {{ event.dossierReference }}</p>
                  </div>

                  <span class="rounded-full px-3 py-1 text-[11px] font-bold" [ngClass]="priorityBadgeClass(event.priority)">
                    {{ priorityLabel(event.priority) }}
                  </span>
                </div>
              </div>

              <div *ngIf="visibleTodayEvents.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
                Aucun événement prévu aujourd’hui.
              </div>
            </div>
          </section>

          <section class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div class="mb-5">
              <h2 class="text-2xl font-black text-slate-900">🗓️ Événements de la semaine</h2>
              <p class="text-sm text-slate-500">Préparation anticipée du cabinet.</p>
            </div>

            <div class="space-y-3">
              <div
                *ngFor="let event of visibleWeekEvents"
                class="rounded-2xl border p-4 transition"
                [ngClass]="isViewed('week', event) ? 'border-slate-200 bg-slate-50 opacity-70' : 'border-slate-100 bg-slate-50'"
              >
                <div class="mb-3 flex items-center justify-between gap-2">
                  <span
                    *ngIf="isViewed('week', event)"
                    class="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700"
                  >
                    ✓ Vu
                  </span>

                  <div class="ml-auto flex items-center gap-2">
                    <button
                      type="button"
                      (click)="markAsViewed('week', event)"
                      class="rounded-full bg-sky-100 px-3 py-1 text-[11px] font-bold text-sky-700"
                    >
                      Marquer vu
                    </button>
                    <button
                      type="button"
                      (click)="hideItem('week', event)"
                      class="rounded-full bg-slate-200 px-3 py-1 text-[11px] font-bold text-slate-700"
                    >
                      Masquer
                    </button>
                  </div>
                </div>

                <div class="flex items-start justify-between gap-3">
                  <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="rounded-full px-2.5 py-1 text-[11px] font-bold" [ngClass]="eventTypeBadgeClass(event.eventType)">
                        {{ eventTypeLabel(event.eventType) }}
                      </span>
                      <p class="text-sm font-bold text-slate-900">{{ event.title }}</p>
                    </div>

                    <p class="mt-2 text-xs text-slate-500">{{ event.startAt | date:'dd/MM/yyyy HH:mm' }}</p>
                    <p *ngIf="event.location" class="mt-2 text-xs text-slate-600">📍 {{ event.location }}</p>
                    <p *ngIf="event.dossierReference" class="mt-2 text-xs text-indigo-600">📁 {{ event.dossierReference }}</p>
                  </div>

                  <span class="rounded-full px-3 py-1 text-[11px] font-bold" [ngClass]="priorityBadgeClass(event.priority)">
                    {{ priorityLabel(event.priority) }}
                  </span>
                </div>
              </div>

              <div *ngIf="visibleWeekEvents.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
                Aucun événement prévu cette semaine.
              </div>
            </div>
          </section>
        </div>

        <div class="flex flex-wrap justify-between gap-3">
          <button
            type="button"
            (click)="resetCardState()"
            class="inline-flex items-center justify-center gap-2 rounded-2xl border border-indigo-300 bg-indigo-50 px-6 py-3 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-100"
          >
            <span>♻️</span>
            <span>Réinitialiser vues / masques</span>
          </button>

          <a
            routerLink="/task-dashboard"
            class="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <span>⬅️</span>
            <span>Retour au dashboard</span>
          </a>
        </div>
      </div>
    </div>
  `
})
export class AgendaPageComponent implements OnInit {
  private readonly agendaService = inject(AgendaService);

  private readonly viewedStorageKey = 'agenda-viewed-cards';
  private readonly hiddenStorageKey = 'agenda-hidden-cards';

  loading = false;
  success = '';
  error = '';

  todayEvents: AgendaEvent[] = [];
  weekEvents: AgendaEvent[] = [];

  viewedKeys = new Set<string>();
  hiddenKeys = new Set<string>();

  form: AgendaEvent = {
    title: '',
    description: '',
    eventType: 'AUDIENCE',
    startAt: '',
    endAt: '',
    location: '',
    audienceNumber: '',
    dossierId: null,
    priority: 'HIGH',
    reminderMinutesBefore: 60
  };

  ngOnInit(): void {
    this.restoreState();
    this.loadData();
  }

  get visibleTodayEvents(): AgendaEvent[] {
    return this.todayEvents.filter(item => !this.hiddenKeys.has(this.buildKey('today', item)));
  }

  get visibleWeekEvents(): AgendaEvent[] {
    return this.weekEvents.filter(item => !this.hiddenKeys.has(this.buildKey('week', item)));
  }

  loadData(): void {
    this.agendaService.getToday().subscribe({
      next: (res: AgendaEvent[]) => {
        this.todayEvents = res || [];
      },
      error: (err: unknown) => {
        console.error('Erreur chargement événements aujourd’hui', err);
        this.todayEvents = [];
      }
    });

    this.agendaService.getWeek().subscribe({
      next: (res: AgendaEvent[]) => {
        this.weekEvents = res || [];
      },
      error: (err: unknown) => {
        console.error('Erreur chargement événements semaine', err);
        this.weekEvents = [];
      }
    });
  }

  save(): void {
    this.success = '';
    this.error = '';

    if (!this.form.title?.trim()) {
      this.error = 'Le titre est obligatoire.';
      return;
    }

    if (!this.form.startAt || !this.form.endAt) {
      this.error = 'La date de début et la date de fin sont obligatoires.';
      return;
    }

    const start = new Date(this.form.startAt).getTime();
    const end = new Date(this.form.endAt).getTime();

    if (end < start) {
      this.error = 'La date de fin doit être après la date de début.';
      return;
    }

    this.loading = true;

    this.agendaService.create(this.form).subscribe({
      next: () => {
        this.success = 'Événement agenda ajouté avec succès.';
        this.loading = false;
        this.resetForm();
        this.loadData();
      },
      error: (err: { error?: { message?: string } }) => {
        this.error = err?.error?.message || 'Erreur lors de l’ajout de l’événement.';
        this.loading = false;
      }
    });
  }

  resetForm(): void {
    this.form = {
      title: '',
      description: '',
      eventType: 'AUDIENCE',
      startAt: '',
      endAt: '',
      location: '',
      audienceNumber: '',
      dossierId: null,
      priority: 'HIGH',
      reminderMinutesBefore: 60
    };
  }

  private buildKey(section: 'today' | 'week', item: AgendaEvent): string {
    return `${section}-${item.id ?? 'no-id'}-${item.title}-${item.startAt}`;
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

  isViewed(section: 'today' | 'week', item: AgendaEvent): boolean {
    return this.viewedKeys.has(this.buildKey(section, item));
  }

  markAsViewed(section: 'today' | 'week', item: AgendaEvent): void {
    this.viewedKeys.add(this.buildKey(section, item));
    this.persistState();
  }

  hideItem(section: 'today' | 'week', item: AgendaEvent): void {
    this.hiddenKeys.add(this.buildKey(section, item));
    this.persistState();
  }

  resetCardState(): void {
    this.viewedKeys.clear();
    this.hiddenKeys.clear();
    this.persistState();
  }

  priorityLabel(priority?: PriorityLevel): string {
    switch (priority) {
      case 'CRITICAL':
        return 'Critique';
      case 'HIGH':
        return 'Haute';
      case 'MEDIUM':
        return 'Moyenne';
      default:
        return 'Faible';
    }
  }

  priorityBadgeClass(priority?: PriorityLevel): string {
    switch (priority) {
      case 'CRITICAL':
        return 'bg-rose-100 text-rose-700';
      case 'HIGH':
        return 'bg-amber-100 text-amber-700';
      case 'MEDIUM':
        return 'bg-sky-100 text-sky-700';
      default:
        return 'bg-emerald-100 text-emerald-700';
    }
  }

  eventTypeLabel(type?: AgendaEventType): string {
    switch (type) {
      case 'AUDIENCE':
        return '⚖️ Audience';
      case 'RENDEZ_VOUS_CLIENT':
        return '🤝 Client';
      case 'REUNION_INTERNE':
        return '🧠 Réunion';
      case 'DEPOT_DOSSIER':
        return '📁 Dépôt';
      case 'EXPERTISE':
        return '🔎 Expertise';
      default:
        return '✨ Autre';
    }
  }

  eventTypeBadgeClass(type?: AgendaEventType): string {
    switch (type) {
      case 'AUDIENCE':
        return 'bg-indigo-100 text-indigo-700';
      case 'RENDEZ_VOUS_CLIENT':
        return 'bg-cyan-100 text-cyan-700';
      case 'REUNION_INTERNE':
        return 'bg-fuchsia-100 text-fuchsia-700';
      case 'DEPOT_DOSSIER':
        return 'bg-emerald-100 text-emerald-700';
      case 'EXPERTISE':
        return 'bg-amber-100 text-amber-700';
      default:
        return 'bg-slate-200 text-slate-700';
    }
  }
}