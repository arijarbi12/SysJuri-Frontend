import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { DossierService } from '../../services/dossier.service';
import { Dossier, DossierStatus } from '../../models/dossier.model';
import { PageResponse } from '../../models/page-response.model';
import { DossierStagnationUtil, StagnationState } from '../../utils/dossier-stagnation.util';
import { BadgeState, DossierBadgeUtil } from '../../utils/dossier-badge.util';

type SearchBadge = {
  icon: string;
  label: string;
  cssClass: string;
};

@Component({
  selector: 'app-dossier-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-full bg-slate-100 p-4 lg:p-8">
      <div class="mx-auto max-w-7xl space-y-6">

        <div class="overflow-hidden rounded-[32px] bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-900 text-white shadow-2xl">
          <div class="grid gap-6 p-6 lg:grid-cols-[1.4fr_0.8fr] lg:p-8">
            <div>
              <div class="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-slate-200">
                <span>⚖️</span>
                <span>Administration des affaires juridiques</span>
              </div>

              <h1 class="text-3xl font-black tracking-tight lg:text-5xl">
                📁 Liste des dossiers
              </h1>

              <p class="mt-3 max-w-2xl text-sm leading-6 text-slate-300 lg:text-base">
                Gestion centralisée des dossiers, consultation rapide, santé métier et détection intelligente de stagnation.
              </p>

              <div class="mt-5 flex flex-wrap gap-3">
                <span class="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-200">
                  🔎 Recherche intelligente
                </span>
                <span class="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-200">
                  📊 Vue claire
                </span>
                <span class="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-2 text-sm font-medium text-rose-200">
                  🚦 Suivi de stagnation
                </span>
              </div>
            </div>

            <div class="flex items-center justify-end">
              <div class="w-full max-w-md rounded-[28px] border border-white/10 bg-white/5 p-5 backdrop-blur">
                <p class="text-sm font-bold uppercase tracking-[0.22em] text-slate-300">📌 Tableau de bord</p>

                <div class="mt-4 grid grid-cols-2 gap-3">
                  <div class="rounded-2xl bg-white/5 p-4">
                    <p class="text-xs text-slate-300">📚 Total</p>
                    <p class="mt-2 text-2xl font-black text-white">{{ totalElements }}</p>
                  </div>

                  <div class="rounded-2xl bg-white/5 p-4">
                    <p class="text-xs text-slate-300">🟢 Actifs</p>
                    <p class="mt-2 text-2xl font-black text-white">{{ countByStagnation('ACTIVE') }}</p>
                  </div>

                  <div class="rounded-2xl bg-white/5 p-4">
                    <p class="text-xs text-slate-300">🟠 À surveiller</p>
                    <p class="mt-2 text-2xl font-black text-white">{{ countByStagnation('WATCH') }}</p>
                  </div>

                  <div class="rounded-2xl bg-white/5 p-4">
                    <p class="text-xs text-slate-300">🔴 Bloqués</p>
                    <p class="mt-2 text-2xl font-black text-white">
                      {{ countByStagnation('STAGNANT') + countByStagnation('CRITICAL') }}
                    </p>
                  </div>
                </div>

                <a
                  routerLink="/dossiers/new"
                  class="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-300 transition hover:from-blue-700 hover:to-indigo-700"
                >
                  <span>➕</span>
                  <span>Ajouter un dossier</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <div class="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
          <div class="mb-4">
            <h2 class="text-xl font-black text-slate-900">🔎 Recherche intelligente</h2>
            <p class="text-sm text-slate-500">Filtre multi-critères avec lecture métier du résultat.</p>
          </div>

          <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <input
              [(ngModel)]="filters.keyword"
              placeholder="🧠 Mot-clé global"
              class="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:bg-white"
            />

            <select
              [(ngModel)]="filters.status"
              class="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:bg-white"
            >
              <option value="">📌 Tous les statuts</option>
              <option value="EN_COURS">🟢 En cours</option>
              <option value="EN_ATTENTE">🟠 En attente</option>
              <option value="ARCHIVE">⚪ Archivé</option>
            </select>

            <input
              [(ngModel)]="filters.reference"
              placeholder="🏷️ Référence"
              class="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:bg-white"
            />

            <input
              [(ngModel)]="filters.titre"
              placeholder="📝 Titre"
              class="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:bg-white"
            />

            <input
              [(ngModel)]="filters.demandeur"
              placeholder="👤 Demandeur"
              class="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:bg-white"
            />

            <input
              [(ngModel)]="filters.defendeur"
              placeholder="🏢 Défendeur"
              class="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:bg-white"
            />

            <input
              [(ngModel)]="filters.juridiction"
              placeholder="🏛️ Juridiction"
              class="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:bg-white"
            />

            <select
              [(ngModel)]="filters.sortDir"
              class="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:bg-white"
            >
              <option value="desc">⬇️ Tri décroissant</option>
              <option value="asc">⬆️ Tri croissant</option>
            </select>
          </div>

          <div class="mt-4 flex flex-wrap gap-3">
            <button
              (click)="search()"
              class="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-800"
            >
              <span>🔍</span>
              <span>Rechercher</span>
            </button>

            <button
              (click)="resetFilters()"
              class="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-50"
            >
              <span>♻️</span>
              <span>Réinitialiser</span>
            </button>
          </div>

          <div *ngIf="searchBadges.length > 0" class="mt-4 flex flex-wrap gap-2">
            <span
              *ngFor="let badge of searchBadges"
              class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ring-1"
              [ngClass]="badge.cssClass"
            >
              <span>{{ badge.icon }}</span>
              <span>{{ badge.label }}</span>
            </span>
          </div>
        </div>

        <div class="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
          <div class="border-b border-slate-100 px-6 py-5">
            <h2 class="text-xl font-black text-slate-900">📋 Portefeuille des dossiers</h2>
            <p class="text-sm text-slate-500">Affichage enrichi avec santé métier, stagnation et actions rapides.</p>
          </div>

          <div *ngIf="loading" class="px-6 py-10 text-center text-slate-500">
            Chargement des dossiers...
          </div>

          <div *ngIf="!loading && dossiers.length === 0" class="px-6 py-10 text-center text-slate-500">
            Aucun dossier trouvé.
          </div>

          <div *ngIf="!loading && dossiers.length > 0" class="overflow-x-auto">
            <table class="min-w-full text-left text-sm">
              <thead class="bg-slate-50 text-slate-600">
                <tr>
                  <th class="px-6 py-4 font-bold">Référence</th>
                  <th class="px-6 py-4 font-bold">Titre</th>
                  <th class="px-6 py-4 font-bold">Parties</th>
                  <th class="px-6 py-4 font-bold">Statut</th>
                  <th class="px-6 py-4 font-bold">Stagnation</th>
                  <th class="px-6 py-4 font-bold">Dernière activité</th>
                  <th class="px-6 py-4 font-bold">Actions</th>
                </tr>
              </thead>

              <tbody>
                <tr *ngFor="let d of dossiers" class="border-t border-slate-100 hover:bg-slate-50/70">
                  <td class="px-6 py-4 font-semibold text-slate-800">
                    #{{ d.reference }}
                  </td>

                  <td class="px-6 py-4">
                    <div class="font-bold text-slate-900">{{ d.titre }}</div>
                    <div class="text-xs text-slate-500">{{ d.juridiction }}</div>
                  </td>

                  <td class="px-6 py-4">
                    <div class="text-slate-700">{{ d.demandeur }}</div>
                    <div class="text-xs text-slate-500">c/ {{ d.defendeur }}</div>
                  </td>

                  <td class="px-6 py-4">
                    <span
                      class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ring-1"
                      [ngClass]="getSmartBadge(d).cssClass"
                      [title]="getSmartBadge(d).reason"
                    >
                      <span>{{ getSmartBadge(d).icon }}</span>
                      <span>{{ getSmartBadge(d).label }}</span>
                    </span>
                  </td>

                  <td class="px-6 py-4">
                    <div class="space-y-2">
                      <span
                        class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ring-1"
                        [ngClass]="getStagnationState(d).cssClass"
                        [title]="getStagnationState(d).reason"
                      >
                        <span>{{ getStagnationState(d).icon }}</span>
                        <span>{{ getStagnationState(d).label }}</span>
                      </span>

                      <div class="text-xs text-slate-500">
                        {{ getStagnationState(d).inactivityDays }} jour(s) sans activité
                      </div>
                    </div>
                  </td>

                  <td class="px-6 py-4">
                    <div class="text-slate-700">
                      {{ getStagnationState(d).lastActivityAt | date:'dd/MM/yyyy HH:mm' }}
                    </div>
                    <div class="text-xs text-slate-500">
                      {{ getActivityTypeLabel(d) }}
                    </div>
                  </td>

                  <td class="px-6 py-4">
                    <div class="flex flex-nowrap items-center gap-2 whitespace-nowrap">
                      <button
                        (click)="goToDetail(d.id!)"
                        class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-50"
                        title="Voir"
                        aria-label="Voir"
                      >
                        👁️
                      </button>

                      <button
                        (click)="goToEdit(d.id!)"
                        class="inline-flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-700"
                        title="Modifier"
                        aria-label="Modifier"
                      >
                        ✏️
                      </button>

                      <button
                        (click)="exportPdf(d.id!)"
                        class="inline-flex h-11 w-11 items-center justify-center rounded-full bg-rose-600 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-rose-700"
                        title="PDF"
                        aria-label="PDF"
                      >
                        📄
                      </button>

                      <button
                        (click)="exportExcel(d.id!)"
                        class="inline-flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-700"
                        title="Excel"
                        aria-label="Excel"
                      >
                        📊
                      </button>

                      <button
                        (click)="deleteDossier(d)"
                        class="inline-flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-800"
                        title="Supprimer"
                        aria-label="Supprimer"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="flex flex-col gap-3 border-t border-slate-100 px-6 py-4 md:flex-row md:items-center md:justify-between">
            <p class="text-sm text-slate-600">
              Page <span class="font-bold">{{ page + 1 }}</span> / <span class="font-bold">{{ totalPages }}</span>
              • Total : <span class="font-bold">{{ totalElements }}</span>
            </p>

            <div class="flex flex-wrap gap-2">
              <button
                (click)="goToPage(0)"
                [disabled]="page === 0"
                class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
              >
                ⏮ Début
              </button>

              <button
                (click)="goToPage(page - 1)"
                [disabled]="page === 0"
                class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
              >
                ◀ Précédent
              </button>

              <button
                (click)="goToPage(page + 1)"
                [disabled]="page + 1 >= totalPages"
                class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
              >
                Suivant ▶
              </button>

              <button
                (click)="goToPage(totalPages - 1)"
                [disabled]="page + 1 >= totalPages"
                class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
              >
                Fin ⏭
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DossierListComponent implements OnInit {
  private dossierService = inject(DossierService);
  private router = inject(Router);

  dossiers: Dossier[] = [];
  loading = false;

  page = 0;
  size = 10;
  totalElements = 0;
  totalPages = 0;

  searchBadges: SearchBadge[] = [];

  filters: {
    keyword: string;
    status: DossierStatus | '';
    reference: string;
    titre: string;
    demandeur: string;
    defendeur: string;
    juridiction: string;
    sortBy: string;
    sortDir: 'asc' | 'desc';
    size: number;
  } = {
    keyword: '',
    status: '',
    reference: '',
    titre: '',
    demandeur: '',
    defendeur: '',
    juridiction: '',
    sortBy: 'updatedAt',
    sortDir: 'desc',
    size: 10
  };

  ngOnInit(): void {
    this.loadDossiers();
    this.updateSearchBadges();
  }

  loadDossiers(): void {
    this.loading = true;

    this.dossierService.getAllAdvanced({
      keyword: this.filters.keyword,
      status: this.filters.status,
      reference: this.filters.reference,
      titre: this.filters.titre,
      demandeur: this.filters.demandeur,
      defendeur: this.filters.defendeur,
      juridiction: this.filters.juridiction,
      page: this.page,
      size: this.filters.size,
      sortBy: this.filters.sortBy,
      sortDir: this.filters.sortDir
    }).subscribe({
      next: (res: PageResponse<Dossier> & { page?: number; number?: number }) => {
        this.dossiers = Array.isArray(res.content) ? res.content : [];
        this.page = res.page ?? res.number ?? 0;
        this.size = res.size ?? this.filters.size;
        this.totalElements = res.totalElements ?? 0;
        this.totalPages = res.totalPages ?? 0;
        this.loading = false;
      },
      error: (err: unknown) => {
        console.error('Erreur chargement dossiers', err);
        this.loading = false;
        alert('Erreur lors du chargement des dossiers');
      }
    });
  }

  search(): void {
    this.page = 0;
    this.updateSearchBadges();
    this.loadDossiers();
  }

  resetFilters(): void {
    this.filters = {
      keyword: '',
      status: '',
      reference: '',
      titre: '',
      demandeur: '',
      defendeur: '',
      juridiction: '',
      sortBy: 'updatedAt',
      sortDir: 'desc',
      size: 10
    };
    this.searchBadges = [];
    this.page = 0;
    this.loadDossiers();
  }

  private updateSearchBadges(): void {
    const badges: SearchBadge[] = [];

    if (this.filters.keyword.trim()) {
      badges.push({
        icon: '🧠',
        label: `Mot-clé : ${this.filters.keyword}`,
        cssClass: 'bg-cyan-100 text-cyan-700 ring-cyan-200'
      });
    }

    if (this.filters.status) {
      const map: Record<DossierStatus, string> = {
        EN_COURS: '🟢 En cours',
        EN_ATTENTE: '🟠 En attente',
        ARCHIVE: '⚪ Archivé'
      };

      badges.push({
        icon: '📌',
        label: map[this.filters.status],
        cssClass: 'bg-amber-100 text-amber-700 ring-amber-200'
      });
    }

    if (this.filters.reference.trim()) {
      badges.push({
        icon: '🏷️',
        label: `Réf : ${this.filters.reference}`,
        cssClass: 'bg-indigo-100 text-indigo-700 ring-indigo-200'
      });
    }

    if (this.filters.titre.trim()) {
      badges.push({
        icon: '📝',
        label: `Titre : ${this.filters.titre}`,
        cssClass: 'bg-fuchsia-100 text-fuchsia-700 ring-fuchsia-200'
      });
    }

    if (this.filters.demandeur.trim()) {
      badges.push({
        icon: '👤',
        label: `Demandeur : ${this.filters.demandeur}`,
        cssClass: 'bg-emerald-100 text-emerald-700 ring-emerald-200'
      });
    }

    if (this.filters.defendeur.trim()) {
      badges.push({
        icon: '🏢',
        label: `Défendeur : ${this.filters.defendeur}`,
        cssClass: 'bg-sky-100 text-sky-700 ring-sky-200'
      });
    }

    if (this.filters.juridiction.trim()) {
      badges.push({
        icon: '🏛️',
        label: `Juridiction : ${this.filters.juridiction}`,
        cssClass: 'bg-violet-100 text-violet-700 ring-violet-200'
      });
    }

    this.searchBadges = badges;
  }

  goToPage(targetPage: number): void {
    if (targetPage < 0 || targetPage >= this.totalPages) {
      return;
    }

    this.page = targetPage;
    this.loadDossiers();
  }

  goToDetail(id: number): void {
    this.router.navigate(['/dossiers', id]);
  }

  goToEdit(id: number): void {
    this.router.navigate(['/dossiers', id, 'edit']);
  }

  exportPdf(id: number): void {
    this.dossierService.exportPdf(id).subscribe({
      next: (blob: Blob) => this.downloadBlob(blob, 'dossier-' + id + '.pdf'),
      error: () => alert('Erreur lors de l’export PDF')
    });
  }

  exportExcel(id: number): void {
    this.dossierService.exportExcel(id).subscribe({
      next: (blob: Blob) => this.downloadBlob(blob, 'dossier-' + id + '.xlsx'),
      error: () => alert('Erreur lors de l’export Excel')
    });
  }

  deleteDossier(dossier: Dossier): void {
    if (!dossier.id) {
      alert('ID du dossier introuvable');
      return;
    }

    const confirmed = confirm('Voulez-vous vraiment supprimer le dossier "' + dossier.titre + '" ?');
    if (!confirmed) {
      return;
    }

    this.dossierService.delete(dossier.id).subscribe({
      next: () => {
        this.loadDossiers();
        alert('Dossier supprimé avec succès');
      },
      error: (err: { status?: number }) => {
        if (err.status === 403) {
          alert('Vous n’êtes pas autorisé à supprimer ce dossier.');
        } else if (err.status === 404) {
          alert('Dossier introuvable.');
        } else {
          alert('Erreur lors de la suppression du dossier.');
        }
      }
    });
  }

  downloadBlob(blob: Blob, fileName: string): void {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  getSmartBadge(dossier: Dossier): BadgeState {
    return DossierBadgeUtil.getBadge(dossier);
  }

  getStagnationState(dossier: Dossier): StagnationState {
    return DossierStagnationUtil.getState(dossier);
  }

  getActivityTypeLabel(dossier: Dossier): string {
    return DossierStagnationUtil.getActivityTypeLabel(
      this.getStagnationState(dossier).lastActivityType
    );
  }

  countCurrentPageByStatus(status: DossierStatus): number {
    return this.dossiers.filter(d => d.status === status).length;
  }

  countByStagnation(code: StagnationState['code']): number {
    return this.dossiers.filter(d => this.getStagnationState(d).code === code).length;
  }
}