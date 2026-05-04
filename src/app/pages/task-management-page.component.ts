import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InternalTaskService } from '../services/internal-task.service';
import { InternalTask } from '../models/internal-task.model';


type TaskStatusFilter = 'ALL' | 'EN_COURS' | 'TERMINEE';
type TaskPriorityFilter = 'ALL' | 'FAIBLE' | 'MOYENNE' | 'ELEVEE' | 'URGENTE';
type TaskBoardSection = 'in-progress' | 'done';

@Component({
  selector: 'app-task-management-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-full bg-slate-100 p-4 lg:p-8">
      <div class="mx-auto max-w-7xl space-y-6">

        <section class="overflow-hidden rounded-[34px] bg-gradient-to-r from-slate-950 via-slate-900 to-blue-900 text-white shadow-2xl">
          <div class="grid gap-6 p-6 lg:grid-cols-[1.35fr_0.95fr] lg:p-8">
            <div>
              <div class="mb-4 flex flex-wrap items-center gap-3">
                <span class="inline-flex items-center gap-2 rounded-full bg-cyan-400/10 px-4 py-1.5 text-xs font-bold text-cyan-100 ring-1 ring-cyan-300/20">
                  <span>🧩</span>
                  <span>Collaboration Command Center</span>
                </span>

                <span class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-slate-200">
                  <span>⚡</span>
                  <span>Coordination interne</span>
                </span>
              </div>

              <h1 class="text-3xl font-black tracking-tight lg:text-5xl">
                Piloter les tâches du cabinet
              </h1>

              <p class="mt-3 max-w-3xl text-sm text-slate-200 lg:text-base">
                Crée, affecte, priorise et suis les tâches internes du cabinet avec une vue claire sur l’avancement,
                l’urgence et les échéances à traiter.
              </p>

              <div class="mt-5 flex flex-wrap gap-3">
                <span class="rounded-2xl border border-sky-400/20 bg-sky-400/10 px-4 py-2 text-sm font-medium text-sky-200">
                  📌 Affectation rapide
                </span>
                <span class="rounded-2xl border border-amber-400/20 bg-amber-400/10 px-4 py-2 text-sm font-medium text-amber-200">
                  🔥 Priorités
                </span>
                <span class="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-200">
                  ✅ Suivi d’avancement
                </span>
              </div>
            </div>

            <div class="rounded-[28px] border border-white/10 bg-white/5 p-5 backdrop-blur">
              <p class="text-sm font-bold uppercase tracking-[0.22em] text-slate-300">
                📊 Vue opérationnelle
              </p>

              <div class="mt-4 grid gap-3 sm:grid-cols-2">
                <div class="rounded-2xl bg-white/5 p-4">
                  <p class="text-xs text-slate-300">Total tâches</p>
                  <p class="mt-2 text-2xl font-black">{{ visibleTasks.length }}</p>
                </div>

                <div class="rounded-2xl bg-white/5 p-4">
                  <p class="text-xs text-slate-300">En cours</p>
                  <p class="mt-2 text-2xl font-black">{{ inProgressCount }}</p>
                </div>

                <div class="rounded-2xl bg-white/5 p-4">
                  <p class="text-xs text-slate-300">Terminées</p>
                  <p class="mt-2 text-2xl font-black">{{ doneCount }}</p>
                </div>

                <div class="rounded-2xl bg-amber-50/10 p-4">
                  <p class="text-xs text-amber-200">Urgentes</p>
                  <p class="mt-2 text-2xl font-black text-amber-100">{{ urgentCount }}</p>
                </div>

                <div class="rounded-2xl bg-rose-50/10 p-4 sm:col-span-2">
                  <div class="mb-2 flex items-center justify-between">
                    <p class="text-sm font-semibold text-rose-100">⏱️ Tâches en retard</p>
                    <span class="rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-bold text-rose-700">
                      {{ overdueCount }}
                    </span>
                  </div>

                  <p class="text-xs leading-6 text-rose-100/90">
                    Les échéances dépassées sont mises en avant pour accélérer le traitement des dossiers prioritaires.
                  </p>
                </div>
              </div>

              <div class="mt-4 flex flex-wrap gap-3">
                <button
                  (click)="loadData()"
                  class="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-cyan-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-400/30 transition hover:bg-cyan-400"
                >
                  <span>🔄</span>
                  <span>Actualiser</span>
                </button>

                <button
                  (click)="resetCardState()"
                  class="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/15"
                >
                  <span>♻️</span>
                  <span>Réinitialiser</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <section class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div class="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 class="text-2xl font-black text-slate-900">➕ Nouvelle tâche interne</h2>
              <p class="text-sm text-slate-500">Planifie une action, assigne-la et définis son niveau de priorité.</p>
            </div>

            <span class="inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-2 text-xs font-bold text-blue-700">
              <span>🛠️</span>
              <span>Création structurée</span>
            </span>
          </div>

          <div *ngIf="success" class="mb-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            ✅ {{ success }}
          </div>

          <div *ngIf="error" class="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
            ❌ {{ error }}
          </div>

          <form class="grid gap-4 md:grid-cols-2 xl:grid-cols-3" (ngSubmit)="save()">
            <input
              [(ngModel)]="form.title"
              name="title"
              placeholder="Titre de la tâche"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-cyan-400"
              required
            />

            <select
              [(ngModel)]="form.priority"
              name="priority"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-cyan-400"
            >
              <option value="FAIBLE">🟢 Faible</option>
              <option value="MOYENNE">🔵 Moyenne</option>
              <option value="ELEVEE">🟠 Élevée</option>
              <option value="URGENTE">🔴 Urgente</option>
            </select>

            <select
              [(ngModel)]="form.status"
              name="status"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-cyan-400"
            >
              <option value="EN_COURS">⏳ En cours</option>
              <option value="TERMINEE">✅ Terminée</option>
            </select>

            <input
              [(ngModel)]="form.assignedToId"
              name="assignedToId"
              type="number"
              placeholder="ID utilisateur assigné"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-cyan-400"
            />

            <input
              [(ngModel)]="form.dossierId"
              name="dossierId"
              type="number"
              placeholder="ID dossier"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-cyan-400"
            />

            <input
              [(ngModel)]="form.dueDate"
              name="dueDate"
              type="datetime-local"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-cyan-400"
            />

            <textarea
              [(ngModel)]="form.description"
              name="description"
              rows="4"
              placeholder="Description détaillée de la tâche"
              class="md:col-span-2 xl:col-span-3 rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-cyan-400"
            ></textarea>

            <div class="md:col-span-2 xl:col-span-3 flex justify-end">
              <button
                type="submit"
                [disabled]="saving"
                class="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-800 disabled:opacity-50"
              >
                <span>➕</span>
                <span>{{ saving ? 'Enregistrement...' : 'Créer la tâche' }}</span>
              </button>
            </div>
          </form>
        </section>

        <section class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div class="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 class="text-2xl font-black text-slate-900">🎛️ Pilotage des tâches</h2>
              <p class="text-sm text-slate-500">Recherche, filtre et suis l’état réel du travail collaboratif.</p>
            </div>

            <div class="inline-flex rounded-full bg-slate-100 p-1">
              <button
                type="button"
                (click)="boardMode = 'board'"
                class="rounded-full px-4 py-2 text-sm font-bold transition"
                [ngClass]="boardMode === 'board' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600'"
              >
                Kanban
              </button>
              <button
                type="button"
                (click)="boardMode = 'list'"
                class="rounded-full px-4 py-2 text-sm font-bold transition"
                [ngClass]="boardMode === 'list' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600'"
              >
                Liste
              </button>
            </div>
          </div>

          <div class="grid gap-4 lg:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr]">
            <input
              [(ngModel)]="searchTerm"
              name="searchTerm"
              placeholder="Rechercher par titre, dossier, assigné..."
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-cyan-400"
            />

            <select
              [(ngModel)]="statusFilter"
              name="statusFilter"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-cyan-400"
            >
              <option value="ALL">Tous les statuts</option>
              <option value="EN_COURS">En cours</option>
              <option value="TERMINEE">Terminée</option>
            </select>

            <select
              [(ngModel)]="priorityFilter"
              name="priorityFilter"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-cyan-400"
            >
              <option value="ALL">Toutes les priorités</option>
              <option value="FAIBLE">Faible</option>
              <option value="MOYENNE">Moyenne</option>
              <option value="ELEVEE">Élevée</option>
              <option value="URGENTE">Urgente</option>
            </select>

            <button
              type="button"
              (click)="clearFilters()"
              class="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
            >
              Effacer filtres
            </button>
          </div>

          <div *ngIf="boardMode === 'board'" class="mt-6 grid gap-6 xl:grid-cols-[1fr_1fr_0.78fr]">
            <section class="rounded-[28px] border border-slate-200 bg-slate-50 p-4">
              <div class="mb-4 flex items-center justify-between">
                <div>
                  <h3 class="text-lg font-black text-slate-900">⏳ En cours</h3>
                  <p class="text-xs text-slate-500">Actions actives du cabinet</p>
                </div>
                <span class="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-700">
                  {{ boardInProgress.length }}
                </span>
              </div>

              <div class="space-y-3">
                <div
                  *ngFor="let task of boardInProgress"
                  class="rounded-[24px] border bg-white p-4 shadow-sm transition"
                  [ngClass]="isViewed('in-progress', task) ? 'border-slate-200 opacity-80' : 'border-slate-100 hover:-translate-y-0.5 hover:shadow-md'"
                >
                  <div class="mb-3 flex items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="rounded-full px-2.5 py-1 text-[11px] font-bold" [ngClass]="priorityBadgeClass(task.priority)">
                        {{ priorityLabel(task.priority) }}
                      </span>

                      <span
                        *ngIf="isOverdue(task)"
                        class="rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-bold text-rose-700"
                      >
                        En retard
                      </span>

                      <span
                        *ngIf="isViewed('in-progress', task)"
                        class="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700"
                      >
                        Vu
                      </span>
                    </div>

                    <button
                      type="button"
                      (click)="hideItem('in-progress', task)"
                      class="rounded-full bg-slate-200 px-3 py-1 text-[11px] font-bold text-slate-700"
                    >
                      Masquer
                    </button>
                  </div>

                  <p class="text-base font-black text-slate-900">{{ task.title }}</p>

                  <p *ngIf="task.description" class="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
                    {{ task.description }}
                  </p>

                  <div class="mt-3 grid gap-2 text-xs text-slate-500">
                    <p *ngIf="task.assignedToName">👤 Assignée à : <span class="font-semibold text-slate-700">{{ task.assignedToName }}</span></p>
                    <p *ngIf="task.createdByName">🧑 Créée par : <span class="font-semibold text-slate-700">{{ task.createdByName }}</span></p>
                    <p *ngIf="task.dossierReference">📁 {{ task.dossierReference }}</p>
                    <p *ngIf="task.dueDate">⏰ Échéance : {{ task.dueDate | date:'dd/MM/yyyy HH:mm' }}</p>
                  </div>

                  <div class="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      (click)="markViewed('in-progress', task)"
                      class="rounded-full bg-sky-100 px-3 py-2 text-xs font-bold text-sky-700"
                    >
                      Marquer vu
                    </button>

                    <button
                      type="button"
                      (click)="markAsDone(task)"
                      class="rounded-full bg-emerald-600 px-3 py-2 text-xs font-bold text-white"
                    >
                      Marquer terminée
                    </button>
                  </div>
                </div>

                <div *ngIf="boardInProgress.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
                  Aucune tâche en cours pour les filtres actuels.
                </div>
              </div>
            </section>

            <section class="rounded-[28px] border border-slate-200 bg-slate-50 p-4">
              <div class="mb-4 flex items-center justify-between">
                <div>
                  <h3 class="text-lg font-black text-slate-900">✅ Terminées</h3>
                  <p class="text-xs text-slate-500">Travail clôturé</p>
                </div>
                <span class="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                  {{ boardDone.length }}
                </span>
              </div>

              <div class="space-y-3">
                <div
                  *ngFor="let task of boardDone"
                  class="rounded-[24px] border border-slate-100 bg-white p-4 shadow-sm transition"
                  [ngClass]="isViewed('done', task) ? 'opacity-70' : 'hover:-translate-y-0.5 hover:shadow-md'"
                >
                  <div class="mb-3 flex items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                        Terminée
                      </span>
                      <span class="rounded-full px-2.5 py-1 text-[11px] font-bold" [ngClass]="priorityBadgeClass(task.priority)">
                        {{ priorityLabel(task.priority) }}
                      </span>
                    </div>

                    <button
                      type="button"
                      (click)="hideItem('done', task)"
                      class="rounded-full bg-slate-200 px-3 py-1 text-[11px] font-bold text-slate-700"
                    >
                      Masquer
                    </button>
                  </div>

                  <p class="text-base font-black text-slate-900">{{ task.title }}</p>

                  <p *ngIf="task.description" class="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
                    {{ task.description }}
                  </p>

                  <div class="mt-3 grid gap-2 text-xs text-slate-500">
                    <p *ngIf="task.assignedToName">👤 {{ task.assignedToName }}</p>
                    <p *ngIf="task.dossierReference">📁 {{ task.dossierReference }}</p>
                    <p *ngIf="task.updatedAt">🕒 Mise à jour : {{ task.updatedAt | date:'dd/MM/yyyy HH:mm' }}</p>
                  </div>

                  <div class="mt-4">
                    <button
                      type="button"
                      (click)="markViewed('done', task)"
                      class="rounded-full bg-sky-100 px-3 py-2 text-xs font-bold text-sky-700"
                    >
                      Marquer vu
                    </button>
                  </div>
                </div>

                <div *ngIf="boardDone.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
                  Aucune tâche terminée pour les filtres actuels.
                </div>
              </div>
            </section>

            <section class="space-y-4">
              <div class="rounded-[28px] border border-rose-200 bg-gradient-to-br from-rose-50 to-white p-5 shadow-sm">
                <div class="mb-3 flex items-center justify-between">
                  <div>
                    <h3 class="text-lg font-black text-slate-900">🚨 Focus urgence</h3>
                    <p class="text-xs text-slate-500">Tâches critiques et retardées</p>
                  </div>
                  <span class="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700">
                    {{ focusTasks.length }}
                  </span>
                </div>

                <div class="space-y-3">
                  <div *ngFor="let task of focusTasks" class="rounded-2xl border border-rose-100 bg-white p-4">
                    <div class="flex items-start justify-between gap-3">
                      <div class="min-w-0">
                        <p class="text-sm font-black text-slate-900">{{ task.title }}</p>
                        <p *ngIf="task.assignedToName" class="mt-1 text-xs text-slate-500">👤 {{ task.assignedToName }}</p>
                        <p *ngIf="task.dueDate" class="mt-1 text-xs text-rose-600">⏰ {{ task.dueDate | date:'dd/MM/yyyy HH:mm' }}</p>
                      </div>
                      <span class="rounded-full px-2.5 py-1 text-[11px] font-bold" [ngClass]="priorityBadgeClass(task.priority)">
                        {{ priorityLabel(task.priority) }}
                      </span>
                    </div>
                  </div>

                  <div *ngIf="focusTasks.length === 0" class="rounded-2xl border border-dashed border-rose-200 bg-white p-4 text-center text-sm text-slate-500">
                    Aucun point critique actuellement.
                  </div>
                </div>
              </div>

              <div class="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
                <h3 class="text-lg font-black text-slate-900">🧠 Lecture intelligente</h3>
                <p class="mt-2 text-sm leading-6 text-slate-600">
                  Cette page met en avant les urgences, les tâches en retard, les affectations et les éléments déjà vus,
                  pour aider le cabinet à piloter l’exécution sans perdre de temps.
                </p>
              </div>
            </section>
          </div>

          <div *ngIf="boardMode === 'list'" class="mt-6 space-y-3">
            <div
              *ngFor="let task of visibleTasks"
              class="rounded-[24px] border border-slate-200 bg-slate-50 p-4 transition hover:bg-white hover:shadow-sm"
            >
              <div class="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <p class="text-base font-black text-slate-900">{{ task.title }}</p>

                    <span class="rounded-full px-2.5 py-1 text-[11px] font-bold" [ngClass]="statusBadgeClass(task.status)">
                      {{ statusLabel(task.status) }}
                    </span>

                    <span class="rounded-full px-2.5 py-1 text-[11px] font-bold" [ngClass]="priorityBadgeClass(task.priority)">
                      {{ priorityLabel(task.priority) }}
                    </span>

                    <span
                      *ngIf="isOverdue(task)"
                      class="rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-bold text-rose-700"
                    >
                      En retard
                    </span>
                  </div>

                  <p *ngIf="task.description" class="mt-2 text-sm leading-6 text-slate-600">
                    {{ task.description }}
                  </p>

                  <div class="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                    <span *ngIf="task.assignedToName">👤 {{ task.assignedToName }}</span>
                    <span *ngIf="task.createdByName">🧑 {{ task.createdByName }}</span>
                    <span *ngIf="task.dossierReference">📁 {{ task.dossierReference }}</span>
                    <span *ngIf="task.dueDate">⏰ {{ task.dueDate | date:'dd/MM/yyyy HH:mm' }}</span>
                  </div>
                </div>

                <div class="flex flex-wrap gap-2">
                  <button
                    type="button"
                    (click)="markViewed(task.status === 'TERMINEE' ? 'done' : 'in-progress', task)"
                    class="rounded-full bg-sky-100 px-3 py-2 text-xs font-bold text-sky-700"
                  >
                    Marquer vu
                  </button>

                  <button
                    *ngIf="task.status === 'EN_COURS'"
                    type="button"
                    (click)="markAsDone(task)"
                    class="rounded-full bg-emerald-600 px-3 py-2 text-xs font-bold text-white"
                  >
                    Terminer
                  </button>
                </div>
              </div>
            </div>

            <div *ngIf="visibleTasks.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
              Aucune tâche trouvée.
            </div>
          </div>
        </section>

        <div class="flex flex-wrap justify-between gap-3">
          <a
            routerLink="/dashboard"
            class="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <span>⬅️</span>
            <span>Retour dashboard</span>
          </a>

          <button
            type="button"
            (click)="loadData()"
            class="inline-flex items-center justify-center gap-2 rounded-2xl border border-cyan-300 bg-cyan-50 px-6 py-3 text-sm font-bold text-cyan-700 shadow-sm transition hover:bg-cyan-100"
          >
            <span>📡</span>
            <span>Synchroniser</span>
          </button>
        </div>
      </div>
    </div>
  `
})
export class TaskManagementPageComponent implements OnInit {
  private readonly taskService = inject(InternalTaskService);

  private readonly viewedStorageKey = 'task-command-center-viewed';
  private readonly hiddenStorageKey = 'task-command-center-hidden';

  loading = false;
  saving = false;
  success = '';
  error = '';

  boardMode: 'board' | 'list' = 'board';

  tasks: InternalTask[] = [];
  viewedKeys = new Set<string>();
  hiddenKeys = new Set<string>();

  searchTerm = '';
  statusFilter: TaskStatusFilter = 'ALL';
  priorityFilter: TaskPriorityFilter = 'ALL';

  form: InternalTask = {
    title: '',
    description: '',
    status: 'EN_COURS',
    priority: 'MOYENNE',
    assignedToId: undefined,
    dossierId: undefined,
    dueDate: ''
  };

  ngOnInit(): void {
    this.restoreState();
    this.loadData();
  }

  get filteredTasks(): InternalTask[] {
    const q = this.searchTerm.trim().toLowerCase();

    return (this.tasks || []).filter(task => {
      const matchesSearch = !q || [
        task.title,
        task.description,
        task.assignedToName,
        task.createdByName,
        task.dossierReference
      ].some(value => (value || '').toLowerCase().includes(q));

      const matchesStatus = this.statusFilter === 'ALL' || task.status === this.statusFilter;
      const matchesPriority = this.priorityFilter === 'ALL' || task.priority === this.priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }

  get visibleTasks(): InternalTask[] {
    return this.filteredTasks.filter(task => !this.hiddenKeys.has(this.buildKey('in-progress', task)) && !this.hiddenKeys.has(this.buildKey('done', task)));
  }

  get boardInProgress(): InternalTask[] {
    return this.filteredTasks
      .filter(task => task.status === 'EN_COURS')
      .filter(task => !this.hiddenKeys.has(this.buildKey('in-progress', task)))
      .sort((a, b) => this.sortTasks(a, b));
  }

  get boardDone(): InternalTask[] {
    return this.filteredTasks
      .filter(task => task.status === 'TERMINEE')
      .filter(task => !this.hiddenKeys.has(this.buildKey('done', task)))
      .sort((a, b) => this.sortTasks(a, b));
  }

  get focusTasks(): InternalTask[] {
    return this.filteredTasks
      .filter(task => task.status === 'EN_COURS')
      .filter(task => this.isOverdue(task) || task.priority === 'URGENTE')
      .sort((a, b) => this.sortTasks(a, b))
      .slice(0, 5);
  }

  get inProgressCount(): number {
    return this.tasks.filter(task => task.status === 'EN_COURS').length;
  }

  get doneCount(): number {
    return this.tasks.filter(task => task.status === 'TERMINEE').length;
  }

  get urgentCount(): number {
    return this.tasks.filter(task => task.priority === 'URGENTE').length;
  }

  get overdueCount(): number {
    return this.tasks.filter(task => this.isOverdue(task)).length;
  }

  loadData(): void {
    this.loading = true;
    this.taskService.getAll().subscribe({
      next: (res: InternalTask[]) => {
        this.tasks = res || [];
        this.loading = false;
      },
      error: (err: unknown) => {
        console.error('Erreur chargement tâches', err);
        this.tasks = [];
        this.loading = false;
      }
    });
  }

  save(): void {
    this.success = '';
    this.error = '';

    if (!this.form.title?.trim()) {
      this.error = 'Le titre de la tâche est obligatoire.';
      return;
    }

    this.saving = true;

    const payload: InternalTask = {
      ...this.form,
      assignedToId: this.normalizeNumber(this.form.assignedToId),
      dossierId: this.normalizeNumber(this.form.dossierId),
      dueDate: this.form.dueDate || undefined
    };

    this.taskService.create(payload).subscribe({
      next: () => {
        this.success = 'Tâche créée avec succès.';
        this.saving = false;
        this.resetForm();
        this.loadData();
      },
      error: (err: { error?: { message?: string } }) => {
        this.error = err?.error?.message || 'Erreur lors de la création de la tâche.';
        this.saving = false;
      }
    });
  }

  markAsDone(task: InternalTask): void {
    if (!task.id) return;

    this.taskService.updateStatus(task.id, 'TERMINEE').subscribe({
      next: () => {
        this.success = 'La tâche a été marquée comme terminée.';
        this.loadData();
      },
      error: (err: unknown) => {
        console.error(err);
        this.error = 'Impossible de mettre à jour le statut.';
      }
    });
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.statusFilter = 'ALL';
    this.priorityFilter = 'ALL';
  }

  resetForm(): void {
    this.form = {
      title: '',
      description: '',
      status: 'EN_COURS',
      priority: 'MOYENNE',
      assignedToId: undefined,
      dossierId: undefined,
      dueDate: ''
    };
  }

  private normalizeNumber(value: number | null | undefined): number | undefined {
    return value === null || value === undefined || Number.isNaN(+value) || +value === 0 ? undefined : +value;
  }

  private sortTasks(a: InternalTask, b: InternalTask): number {
    const priorityOrder: Record<string, number> = {
      URGENTE: 4,
      ELEVEE: 3,
      MOYENNE: 2,
      FAIBLE: 1
    };

    const pa = priorityOrder[a.priority || 'FAIBLE'] || 0;
    const pb = priorityOrder[b.priority || 'FAIBLE'] || 0;

    if (pb !== pa) return pb - pa;

    const da = a.dueDate ? new Date(a.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
    const db = b.dueDate ? new Date(b.dueDate).getTime() : Number.MAX_SAFE_INTEGER;

    return da - db;
  }

  isOverdue(task: InternalTask): boolean {
    if (!task.dueDate || task.status === 'TERMINEE') return false;
    return new Date(task.dueDate).getTime() < Date.now();
  }

  private buildKey(section: TaskBoardSection, task: InternalTask): string {
    return `${section}-${task.id ?? 'no-id'}-${task.title}-${task.dueDate ?? 'no-date'}`;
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

  isViewed(section: TaskBoardSection, task: InternalTask): boolean {
    return this.viewedKeys.has(this.buildKey(section, task));
  }

  markViewed(section: TaskBoardSection, task: InternalTask): void {
    this.viewedKeys.add(this.buildKey(section, task));
    this.persistState();
  }

  hideItem(section: TaskBoardSection, task: InternalTask): void {
    this.hiddenKeys.add(this.buildKey(section, task));
    this.persistState();
  }

  resetCardState(): void {
    this.viewedKeys.clear();
    this.hiddenKeys.clear();
    this.persistState();
  }

  priorityLabel(priority?: InternalTask['priority']): string {
    switch (priority) {
      case 'URGENTE':
        return 'Urgente';
      case 'ELEVEE':
        return 'Élevée';
      case 'MOYENNE':
        return 'Moyenne';
      default:
        return 'Faible';
    }
  }

  priorityBadgeClass(priority?: InternalTask['priority']): string {
    switch (priority) {
      case 'URGENTE':
        return 'bg-rose-100 text-rose-700';
      case 'ELEVEE':
        return 'bg-amber-100 text-amber-700';
      case 'MOYENNE':
        return 'bg-sky-100 text-sky-700';
      default:
        return 'bg-emerald-100 text-emerald-700';
    }
  }

  statusLabel(status?: InternalTask['status']): string {
    return status === 'TERMINEE' ? 'Terminée' : 'En cours';
  }

  statusBadgeClass(status?: InternalTask['status']): string {
    return status === 'TERMINEE'
      ? 'bg-emerald-100 text-emerald-700'
      : 'bg-indigo-100 text-indigo-700';
  }
}