import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DeadlineService } from '../../services/deadline.service';
import {
  PriorityLevel,
  DeadlineType,
  ProceduralDeadline
} from '../../models/deadline.model';

@Component({
  selector: 'app-deadline-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-full bg-slate-100 p-4 lg:p-8">
      <div class="mx-auto max-w-7xl space-y-6">

        <section class="overflow-hidden rounded-[32px] bg-gradient-to-r from-slate-950 via-slate-900 to-amber-800 text-white shadow-2xl">
          <div class="grid gap-6 p-6 lg:grid-cols-[1.45fr_0.95fr] lg:p-8">
            <div>
              <div class="mb-4 flex flex-wrap items-center gap-3">
                <span class="inline-flex items-center gap-2 rounded-full bg-amber-400/15 px-4 py-1.5 text-xs font-bold text-amber-100 ring-1 ring-amber-300/20">
                  <span>⏳</span>
                  <span>Délais procéduraux</span>
                </span>

                <span class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-slate-200">
                  <span>🛡️</span>
                  <span>Prévention des retards</span>
                </span>
              </div>

              <h1 class="text-3xl font-black tracking-tight text-white lg:text-5xl">
                Suivre les délais juridiques
              </h1>

              <p class="mt-3 max-w-3xl text-sm text-slate-200 lg:text-base">
                Enregistre les délais d’appel, cassation, conclusions, signification et autres échéances importantes.
              </p>

              <div class="mt-5 flex flex-wrap gap-3">
                <span class="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-200">
                  ☀️ Aujourd’hui
                </span>
                <span class="rounded-2xl border border-amber-400/20 bg-amber-400/10 px-4 py-2 text-sm font-medium text-amber-200">
                  🗓️ Cette semaine
                </span>
                <span class="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-2 text-sm font-medium text-rose-200">
                  🚨 En retard
                </span>
              </div>
            </div>

            <div class="rounded-[28px] border border-white/10 bg-white/5 p-5 backdrop-blur">
              <p class="text-sm font-bold uppercase tracking-[0.22em] text-slate-300">
                📊 Résumé délais
              </p>

              <div class="mt-4 grid gap-3 sm:grid-cols-2">
                <div class="rounded-2xl bg-white/5 p-4">
                  <p class="text-xs text-slate-300">Aujourd’hui</p>
                  <p class="mt-2 text-2xl font-black text-white">{{ visibleTodayDeadlines.length }}</p>
                </div>

                <div class="rounded-2xl bg-white/5 p-4">
                  <p class="text-xs text-slate-300">Cette semaine</p>
                  <p class="mt-2 text-2xl font-black text-white">{{ visibleWeekDeadlines.length }}</p>
                </div>

                <div class="rounded-2xl bg-rose-50/10 p-4 sm:col-span-2">
                  <div class="mb-2 flex items-center justify-between">
                    <p class="text-sm font-semibold text-rose-200">🚨 Délais en retard</p>
                    <span class="rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-bold text-rose-700 ring-1 ring-rose-200">
                      {{ urgencyLabel() }}
                    </span>
                  </div>

                  <p class="text-3xl font-black text-white">{{ visibleOverdueDeadlines.length }}</p>

                  <p class="mt-2 text-xs leading-6 text-rose-100">
                    {{ overdueMessage() }}
                  </p>
                </div>
              </div>

              <div class="mt-4 flex flex-wrap gap-3">
                <button
                  (click)="loadData()"
                  class="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-amber-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-amber-300/30 transition hover:bg-amber-700"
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
              <h2 class="text-2xl font-black text-slate-900">➕ Ajouter un délai procédural</h2>
              <p class="text-sm text-slate-500">Appel, cassation, conclusions, signification, dépôt de pièces...</p>
            </div>

            <span class="inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2 text-xs font-bold text-amber-700">
              <span>⚖️</span>
              <span>Surveillance juridique</span>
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
              [(ngModel)]="form.dossierId"
              name="dossierId"
              type="number"
              placeholder="ID dossier"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-amber-400"
              required
            />

            <input
              [(ngModel)]="form.title"
              name="title"
              placeholder="Titre du délai"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-amber-400"
              required
            />

            <select
              [(ngModel)]="form.deadlineType"
              name="deadlineType"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-amber-400"
            >
              <option value="APPEL">⚖️ Appel</option>
              <option value="CASSATION">🏛️ Cassation</option>
              <option value="CONCLUSIONS">📝 Conclusions</option>
              <option value="SIGNIFICATION">📨 Signification</option>
              <option value="DEPOT_PIECES">📎 Dépôt pièces</option>
              <option value="PAIEMENT">💳 Paiement</option>
              <option value="AUTRE">✨ Autre</option>
            </select>

            <input
              [(ngModel)]="form.dueDate"
              name="dueDate"
              type="datetime-local"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-amber-400"
              required
            />

            <select
              [(ngModel)]="form.priority"
              name="priority"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-amber-400"
            >
              <option value="LOW">🟢 Faible</option>
              <option value="MEDIUM">🔵 Moyenne</option>
              <option value="HIGH">🟠 Haute</option>
              <option value="CRITICAL">🔴 Critique</option>
            </select>

            <input
              [(ngModel)]="form.legalReference"
              name="legalReference"
              placeholder="Référence légale"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-amber-400"
            />

            <input
              [(ngModel)]="form.remindAt"
              name="remindAt"
              type="datetime-local"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-amber-400"
            />

            <label class="flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700">
              <input
                [(ngModel)]="form.autoPeriodicReminder"
                name="autoPeriodicReminder"
                type="checkbox"
              />
              <span>🔁 Rappel périodique automatique</span>
            </label>

            <textarea
              [(ngModel)]="form.description"
              name="description"
              rows="4"
              placeholder="Description"
              class="md:col-span-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-amber-400"
            ></textarea>

            <div class="md:col-span-2 flex justify-end">
              <button
                type="submit"
                [disabled]="loading"
                class="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-800 disabled:opacity-50"
              >
                <span>💾</span>
                <span>{{ loading ? 'Enregistrement...' : 'Ajouter délai' }}</span>
              </button>
            </div>
          </form>
        </section>

        <div class="grid gap-6 xl:grid-cols-3">
          <section class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div class="mb-5">
              <h2 class="text-2xl font-black text-slate-900">☀️ Aujourd’hui</h2>
              <p class="text-sm text-slate-500">Délais à traiter immédiatement.</p>
            </div>

            <div class="space-y-3">
              <div
                *ngFor="let item of visibleTodayDeadlines"
                class="rounded-2xl border p-4 transition"
                [ngClass]="isViewed('today', item) ? 'border-slate-200 bg-slate-50 opacity-70' : 'border-slate-100 bg-slate-50'"
              >
                <div class="mb-3 flex items-center justify-between gap-2">
                  <span
                    *ngIf="isViewed('today', item)"
                    class="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700"
                  >
                    ✓ Vu
                  </span>

                  <div class="ml-auto flex items-center gap-2">
                    <button
                      type="button"
                      (click)="markAsViewed('today', item)"
                      class="rounded-full bg-sky-100 px-3 py-1 text-[11px] font-bold text-sky-700"
                    >
                      Marquer vu
                    </button>
                    <button
                      type="button"
                      (click)="hideItem('today', item)"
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

              <div *ngIf="visibleTodayDeadlines.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
                Aucun délai pour aujourd’hui.
              </div>
            </div>
          </section>

          <section class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div class="mb-5">
              <h2 class="text-2xl font-black text-slate-900">🗓️ Cette semaine</h2>
              <p class="text-sm text-slate-500">Délais à anticiper.</p>
            </div>

            <div class="space-y-3">
              <div
                *ngFor="let item of visibleWeekDeadlines"
                class="rounded-2xl border p-4 transition"
                [ngClass]="isViewed('week', item) ? 'border-slate-200 bg-slate-50 opacity-70' : 'border-slate-100 bg-slate-50'"
              >
                <div class="mb-3 flex items-center justify-between gap-2">
                  <span
                    *ngIf="isViewed('week', item)"
                    class="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700"
                  >
                    ✓ Vu
                  </span>

                  <div class="ml-auto flex items-center gap-2">
                    <button
                      type="button"
                      (click)="markAsViewed('week', item)"
                      class="rounded-full bg-sky-100 px-3 py-1 text-[11px] font-bold text-sky-700"
                    >
                      Marquer vu
                    </button>
                    <button
                      type="button"
                      (click)="hideItem('week', item)"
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
              <p class="text-sm text-slate-500">Traitement prioritaire requis.</p>
            </div>

            <div class="space-y-3">
              <div
                *ngFor="let item of visibleOverdueDeadlines"
                class="rounded-2xl border p-4 transition"
                [ngClass]="isViewed('overdue', item) ? 'border-rose-200 bg-rose-50 opacity-70' : 'border-rose-200 bg-rose-50'"
              >
                <div class="mb-3 flex items-center justify-between gap-2">
                  <span
                    *ngIf="isViewed('overdue', item)"
                    class="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700"
                  >
                    ✓ Vu
                  </span>

                  <div class="ml-auto flex items-center gap-2">
                    <button
                      type="button"
                      (click)="markAsViewed('overdue', item)"
                      class="rounded-full bg-sky-100 px-3 py-1 text-[11px] font-bold text-sky-700"
                    >
                      Marquer vu
                    </button>
                    <button
                      type="button"
                      (click)="hideItem('overdue', item)"
                      class="rounded-full bg-slate-200 px-3 py-1 text-[11px] font-bold text-slate-700"
                    >
                      Masquer
                    </button>
                  </div>
                </div>

                <div class="flex items-start justify-between gap-3">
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
              </div>

              <div *ngIf="visibleOverdueDeadlines.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
                Aucun délai en retard ✅
              </div>
            </div>
          </section>
        </div>

        <div class="flex flex-wrap justify-between gap-3">
          <button
            type="button"
            (click)="resetCardState()"
            class="inline-flex items-center justify-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-6 py-3 text-sm font-bold text-amber-700 shadow-sm transition hover:bg-amber-100"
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
export class DeadlinePageComponent implements OnInit {
  private readonly deadlineService = inject(DeadlineService);

  private readonly viewedStorageKey = 'deadline-viewed-cards';
  private readonly hiddenStorageKey = 'deadline-hidden-cards';

  loading = false;
  success = '';
  error = '';

  todayDeadlines: ProceduralDeadline[] = [];
  weekDeadlines: ProceduralDeadline[] = [];
  overdueDeadlines: ProceduralDeadline[] = [];

  viewedKeys = new Set<string>();
  hiddenKeys = new Set<string>();

  form: ProceduralDeadline = {
    dossierId: 0,
    title: '',
    description: '',
    deadlineType: 'APPEL',
    dueDate: '',
    priority: 'HIGH',
    legalReference: '',
    remindAt: '',
    autoPeriodicReminder: true
  };

  ngOnInit(): void {
    this.restoreState();
    this.loadData();
  }

  get visibleTodayDeadlines(): ProceduralDeadline[] {
    return this.todayDeadlines.filter(item => !this.hiddenKeys.has(this.buildKey('today', item)));
  }

  get visibleWeekDeadlines(): ProceduralDeadline[] {
    return this.weekDeadlines.filter(item => !this.hiddenKeys.has(this.buildKey('week', item)));
  }

  get visibleOverdueDeadlines(): ProceduralDeadline[] {
    return this.overdueDeadlines.filter(item => !this.hiddenKeys.has(this.buildKey('overdue', item)));
  }

  loadData(): void {
    this.deadlineService.getToday().subscribe({
      next: (res: ProceduralDeadline[]) => {
        this.todayDeadlines = res || [];
      },
      error: (err: unknown) => {
        console.error('Erreur chargement délais aujourd’hui', err);
        this.todayDeadlines = [];
      }
    });

    this.deadlineService.getWeek().subscribe({
      next: (res: ProceduralDeadline[]) => {
        this.weekDeadlines = res || [];
      },
      error: (err: unknown) => {
        console.error('Erreur chargement délais semaine', err);
        this.weekDeadlines = [];
      }
    });

    this.deadlineService.getOverdue().subscribe({
      next: (res: ProceduralDeadline[]) => {
        this.overdueDeadlines = res || [];
      },
      error: (err: unknown) => {
        console.error('Erreur chargement délais en retard', err);
        this.overdueDeadlines = [];
      }
    });
  }

  save(): void {
    this.success = '';
    this.error = '';

    if (!this.form.dossierId || this.form.dossierId <= 0) {
      this.error = 'L’ID dossier est obligatoire.';
      return;
    }

    if (!this.form.title?.trim()) {
      this.error = 'Le titre du délai est obligatoire.';
      return;
    }

    if (!this.form.dueDate) {
      this.error = 'La date d’échéance est obligatoire.';
      return;
    }

    this.loading = true;

    this.deadlineService.create(this.form).subscribe({
      next: () => {
        this.success = 'Délai procédural ajouté avec succès.';
        this.loading = false;
        this.resetForm();
        this.loadData();
      },
      error: (err: { error?: { message?: string } }) => {
        this.error = err?.error?.message || 'Erreur lors de l’ajout du délai.';
        this.loading = false;
      }
    });
  }

  resetForm(): void {
    this.form = {
      dossierId: 0,
      title: '',
      description: '',
      deadlineType: 'APPEL',
      dueDate: '',
      priority: 'HIGH',
      legalReference: '',
      remindAt: '',
      autoPeriodicReminder: true
    };
  }

  private buildKey(section: 'today' | 'week' | 'overdue', item: ProceduralDeadline): string {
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

  isViewed(section: 'today' | 'week' | 'overdue', item: ProceduralDeadline): boolean {
    return this.viewedKeys.has(this.buildKey(section, item));
  }

  markAsViewed(section: 'today' | 'week' | 'overdue', item: ProceduralDeadline): void {
    this.viewedKeys.add(this.buildKey(section, item));
    this.persistState();
  }

  hideItem(section: 'today' | 'week' | 'overdue', item: ProceduralDeadline): void {
    this.hiddenKeys.add(this.buildKey(section, item));
    this.persistState();
  }

  resetCardState(): void {
    this.viewedKeys.clear();
    this.hiddenKeys.clear();
    this.persistState();
  }

  urgencyLabel(): string {
    const count = this.visibleOverdueDeadlines.length;
    if (count >= 5) return 'Critique';
    if (count >= 2) return 'Élevée';
    if (count >= 1) return 'Active';
    return 'Stable';
  }

  overdueMessage(): string {
    const count = this.visibleOverdueDeadlines.length;
    if (count === 0) return 'Aucun retard détecté.';
    if (count === 1) return '1 délai en retard demande une action immédiate.';
    return `${count} délais en retard demandent une priorisation forte.`;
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

  deadlineTypeLabel(type?: DeadlineType): string {
    switch (type) {
      case 'APPEL':
        return '⚖️ Appel';
      case 'CASSATION':
        return '🏛️ Cassation';
      case 'CONCLUSIONS':
        return '📝 Conclusions';
      case 'SIGNIFICATION':
        return '📨 Signification';
      case 'DEPOT_PIECES':
        return '📎 Dépôt pièces';
      case 'PAIEMENT':
        return '💳 Paiement';
      default:
        return '✨ Autre';
    }
  }

  deadlineTypeBadgeClass(type?: DeadlineType): string {
    switch (type) {
      case 'APPEL':
        return 'bg-indigo-100 text-indigo-700';
      case 'CASSATION':
        return 'bg-slate-200 text-slate-700';
      case 'CONCLUSIONS':
        return 'bg-sky-100 text-sky-700';
      case 'SIGNIFICATION':
        return 'bg-fuchsia-100 text-fuchsia-700';
      case 'DEPOT_PIECES':
        return 'bg-emerald-100 text-emerald-700';
      case 'PAIEMENT':
        return 'bg-amber-100 text-amber-700';
      default:
        return 'bg-slate-200 text-slate-700';
    }
  }
}