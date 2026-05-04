import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { DossierService } from '../../services/dossier.service';
import { DossierDocumentService } from '../../services/dossier-document.service';

import { Dossier } from '../../models/dossier.model';
import { DossierDocument } from '../../models/dossier-document.model';
import { DossierHistorique } from '../../models/dossier-historique.model';
import { PageResponse } from '../../models/page-response.model';

import { BadgeState, DossierBadgeUtil } from '../../utils/dossier-badge.util';
import { DossierStagnationUtil, StagnationState } from '../../utils/dossier-stagnation.util';

type HistoriqueTab = 'ALL' | 'DOSSIER' | 'STATUT' | 'DOCUMENT';

type CompletionCheck = {
  key: string;
  label: string;
  shortLabel: string;
  passed: boolean;
  points: number;
  score: number;
  hint: string;
};

type CompletionState = {
  score: number;
  level: 'LOW' | 'MEDIUM' | 'GOOD' | 'COMPLETE';
  label: string;
  color: 'rose' | 'amber' | 'emerald' | 'cyan';
  missingFields: string[];
  checks: CompletionCheck[];
};

@Component({
  selector: 'app-dossier-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-full bg-slate-100 p-4 lg:p-8">
      <div class="mx-auto max-w-7xl">
        <div
          *ngIf="loading"
          class="rounded-[28px] border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm"
        >
          Chargement du dossier...
        </div>

        <div *ngIf="!loading && dossier" class="space-y-6">

          <div class="overflow-hidden rounded-[32px] bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-900 text-white shadow-2xl">
            <div class="grid gap-6 p-6 lg:grid-cols-[1.5fr_0.8fr] lg:p-8">
              <div>
                <div class="mb-4 flex flex-wrap items-center gap-3">
                  <span
                    class="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold backdrop-blur ring-1"
                    [ngClass]="getDetailBadgeClasses(dossier)"
                    [title]="getSmartBadge(dossier).reason"
                  >
                    <span>{{ getSmartBadge(dossier).icon }}</span>
                    <span>{{ getSmartBadge(dossier).label }}</span>
                  </span>

                  <span class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-slate-200">
                    <span>⚖️</span>
                    <span>Dossier juridique</span>
                  </span>
                </div>

                <h1 class="text-3xl font-black tracking-tight text-white lg:text-5xl">
                  📘 {{ dossier.titre }}
                </h1>

                <p class="mt-3 text-sm text-slate-200 lg:text-base">
                  Référence :
                  <span class="font-semibold text-white">#{{ dossier.reference }}</span>
                </p>

                <div class="mt-5 flex flex-wrap gap-3">
                  <span class="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-200">
                    🧭 Gestion centralisée
                  </span>
                  <span class="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-200">
                    📈 Suivi structuré
                  </span>
                  <span class="rounded-2xl border border-fuchsia-400/20 bg-fuchsia-400/10 px-4 py-2 text-sm font-medium text-fuchsia-200">
                    ⚡ Export rapide
                  </span>
                </div>
              </div>

              <div class="rounded-[28px] border border-white/10 bg-white/5 p-5 backdrop-blur">
                <p class="text-sm font-bold uppercase tracking-[0.22em] text-slate-300">
                  📊 Résumé
                </p>

                <div class="mt-4 grid gap-3 sm:grid-cols-2">
                  <div class="rounded-2xl bg-white/5 p-4">
                    <p class="text-xs text-slate-300">📎 Documents</p>
                    <p class="mt-2 text-2xl font-black text-white">{{ documents.length }}</p>
                  </div>

                  <div class="rounded-2xl bg-white/5 p-4">
                    <p class="text-xs text-slate-300">🕘 Historique</p>
                    <p class="mt-2 text-2xl font-black text-white">{{ historiqueTotal || historique.length }}</p>
                  </div>

                  <div class="rounded-2xl bg-cyan-400/10 p-4">
                    <div class="mb-3 flex items-center justify-between gap-3">
                      <p class="text-sm font-semibold text-cyan-200">🩺 Santé dossier</p>

                      <span
                        class="inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1"
                        [ngClass]="getCompletionBadgeClass()"
                      >
                        <span>{{ completionState.label }}</span>
                      </span>
                    </div>

                    <p class="text-3xl font-black text-white">
                      {{ completionState.score }}/100
                    </p>

                    <div class="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        class="h-full rounded-full transition-all"
                        [ngClass]="getCompletionBarClass()"
                        [style.width.%]="completionState.score"
                      ></div>
                    </div>

                    <p class="mt-2 text-xs text-cyan-100">
                      {{ passedChecksCount() }}/{{ completionState.checks.length }} critères validés
                    </p>
                  </div>

                  <div class="rounded-2xl bg-rose-50/10 p-4">
                    <div class="mb-3 flex items-center justify-between gap-3">
                      <p class="text-sm font-semibold text-rose-200">🚨 Stagnation</p>

                      <span
                        class="inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1"
                        [ngClass]="getStagnationState().cssClass"
                      >
                        <span>{{ getStagnationState().icon }}</span>
                        <span>{{ getStagnationState().shortLabel }}</span>
                      </span>
                    </div>

                    <p class="text-3xl font-black text-white">
                      {{ getStagnationState().inactivityDays }} j
                    </p>

                    <p class="mt-2 text-xs text-rose-100">
                      {{ getStagnationState().reason }}
                    </p>
                  </div>
                </div>

                <div class="mt-4 flex flex-wrap gap-3">
                  <button
                    (click)="exportPdf()"
                    class="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-rose-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-rose-300/30 transition hover:bg-rose-700"
                  >
                    <span>📄</span>
                    <span>PDF</span>
                  </button>

                  <button
                    (click)="exportExcel()"
                    class="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-300/30 transition hover:bg-emerald-700"
                  >
                    <span>📊</span>
                    <span>Excel</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
              <div class="mb-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 class="text-2xl font-black text-slate-900">📑 Informations générales</h2>
                  <p class="text-sm text-slate-500">Vue détaillée et synthèse métier du dossier.</p>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                  <button
                    (click)="goToEdit()"
                    class="inline-flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-700"
                    title="Modifier"
                    aria-label="Modifier"
                  >
                    ✏️
                  </button>

                  <button
                    (click)="deleteDossier()"
                    [disabled]="deletingDossier"
                    class="inline-flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-800 disabled:opacity-50"
                    title="Supprimer"
                    aria-label="Supprimer"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              <div class="grid gap-4 md:grid-cols-2">
                <div class="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Référence</p>
                  <p class="mt-2 text-base font-bold text-slate-900">{{ dossier.reference }}</p>
                </div>

                <div class="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Statut</p>
                  <div class="mt-2">
                    <span
                      class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ring-1"
                      [ngClass]="getSmartBadge(dossier).cssClass"
                    >
                      <span>{{ getSmartBadge(dossier).icon }}</span>
                      <span>{{ getSmartBadge(dossier).label }}</span>
                    </span>
                  </div>
                </div>

                <div class="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Demandeur</p>
                  <p class="mt-2 text-base font-semibold text-slate-800">{{ dossier.demandeur }}</p>
                </div>

                <div class="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Défendeur</p>
                  <p class="mt-2 text-base font-semibold text-slate-800">{{ dossier.defendeur }}</p>
                </div>

                <div class="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Juridiction</p>
                  <p class="mt-2 text-base font-semibold text-slate-800">{{ dossier.juridiction }}</p>
                </div>

                <div class="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Dernière mise à jour</p>
                  <p class="mt-2 text-base font-semibold text-slate-800">
                    {{ dossier.updatedAt | date:'dd/MM/yyyy HH:mm' }}
                  </p>
                </div>
              </div>

              <div class="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Description</p>
                <p class="mt-3 whitespace-pre-line text-sm leading-7 text-slate-700">
                  {{ dossier.description }}
                </p>
              </div>
            </div>

            <div class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
              <div class="mb-4">
                <h2 class="text-2xl font-black text-slate-900">🧠 Analyse qualité</h2>
                <p class="text-sm text-slate-500">Lecture intelligente de la complétude du dossier.</p>
              </div>

              <div class="space-y-3">
                <div
                  *ngFor="let check of completionState.checks"
                  class="rounded-2xl border p-4"
                  [ngClass]="check.passed ? 'border-emerald-200 bg-emerald-50' : 'border-rose-200 bg-rose-50'"
                >
                  <div class="flex items-start justify-between gap-3">
                    <div>
                      <p class="text-sm font-bold text-slate-900">{{ check.label }}</p>
                      <p class="mt-1 text-xs leading-5 text-slate-600">{{ check.hint }}</p>
                    </div>

                    <span
                      class="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-bold ring-1"
                      [ngClass]="getCheckStickerClass(check.passed)"
                    >
                      <span>{{ check.passed ? '✅' : '⚠️' }}</span>
                      <span>{{ check.score }}/{{ check.points }} pts</span>
                    </span>
                  </div>
                </div>
              </div>

              <div *ngIf="failedChecks().length > 0" class="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <p class="text-sm font-bold text-amber-800">À améliorer</p>
                <ul class="mt-2 space-y-1 text-sm text-amber-700">
                  <li *ngFor="let item of failedChecks()">• {{ item.label }}</li>
                </ul>
              </div>
            </div>
          </div>

          <div
            class="rounded-[28px] border p-6 shadow-sm"
            [ngClass]="getStagnationCardClass()"
          >
            <div class="mb-5 flex flex-wrap items-start justify-between gap-4">
              <div>
                <div
                  class="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold ring-1"
                  [ngClass]="getStagnationState().cssClass"
                >
                  <span>{{ getStagnationState().icon }}</span>
                  <span>{{ getStagnationState().label }}</span>
                </div>

                <h2 class="mt-4 text-2xl font-black text-slate-900">
                  🚦 Détection de stagnation
                </h2>

                <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                  {{ getStagnationState().reason }}
                </p>
              </div>
            </div>

            <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div class="rounded-2xl bg-white/80 p-4 shadow-sm">
                <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Jours sans activité</p>
                <p class="mt-2 text-2xl font-black text-slate-900">
                  {{ getStagnationState().inactivityDays }}
                </p>
              </div>

              <div class="rounded-2xl bg-white/80 p-4 shadow-sm">
                <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Dernière activité</p>
                <p class="mt-2 text-sm font-bold text-slate-900">
                  {{ getStagnationState().lastActivityAt | date:'short' }}
                </p>
              </div>

              <div class="rounded-2xl bg-white/80 p-4 shadow-sm">
                <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Type d’activité</p>
                <p class="mt-2 text-sm font-bold text-slate-900">
                  {{ getLastActivityTypeLabel() }}
                </p>
              </div>

              <div class="rounded-2xl bg-white/80 p-4 shadow-sm">
                <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Action suggérée</p>
                <p class="mt-2 text-sm font-medium text-slate-700">
                  {{ getStagnationState().suggestedAction || 'Aucune recommandation.' }}
                </p>
              </div>
            </div>
          </div>

          <div class="grid gap-6 lg:grid-cols-[1fr_1fr]">
            <div class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
              <div class="mb-5 flex items-center justify-between gap-3">
                <div>
                  <h2 class="text-2xl font-black text-slate-900">📎 Documents</h2>
                  <p class="text-sm text-slate-500">Gestion, téléchargement et ajout de pièces.</p>
                </div>

                <label class="inline-flex cursor-pointer items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-800">
                  <span>⬆️</span>
                  <span>{{ uploading ? 'Envoi...' : 'Ajouter un document' }}</span>
                  <input type="file" class="hidden" [disabled]="uploading" (change)="onFileSelected($event)" />
                </label>
              </div>

              <div *ngIf="documents.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
                Aucun document disponible.
              </div>

              <div *ngIf="documents.length > 0" class="space-y-3">
                <div
                  *ngFor="let doc of documents"
                  class="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div class="min-w-0">
                    <p class="truncate text-sm font-bold text-slate-900">📄 {{ doc.originalFileName }}</p>
                    <p class="mt-1 text-xs text-slate-500">
                      {{ formatFileSize(doc.size) }} • {{ doc.contentType || 'Type inconnu' }}
                    </p>
                    <p class="mt-1 text-xs text-slate-500">
                      Ajouté le {{ doc.uploadedAt | date:'dd/MM/yyyy HH:mm' }}
                      <span *ngIf="doc.uploadedBy"> par {{ doc.uploadedBy }}</span>
                    </p>
                  </div>

                  <div class="flex flex-wrap items-center gap-2">
                    <button
                      (click)="downloadDocument(doc)"
                      class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-50"
                      title="Télécharger"
                      aria-label="Télécharger"
                    >
                      ⬇️
                    </button>

                    <button
                      (click)="deleteDocument(doc)"
                      class="inline-flex h-11 w-11 items-center justify-center rounded-full bg-rose-600 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-rose-700"
                      title="Supprimer"
                      aria-label="Supprimer"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
              <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 class="text-2xl font-black text-slate-900">🕘 Aperçu historique</h2>
                  <p class="text-sm text-slate-500">Les dernières actions liées au dossier.</p>
                </div>

                <button
                  (click)="toggleHistoriqueComplet()"
                  class="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-50"
                >
                  <span>🧾</span>
                  <span>{{ showHistoriqueComplet ? 'Masquer historique complet' : 'Historique complet' }}</span>
                </button>
              </div>

              <div *ngIf="historiqueLoading" class="rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                Chargement de l’historique...
              </div>

              <div *ngIf="!historiqueLoading && apercuHistorique.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
                Aucun historique disponible.
              </div>

              <div *ngIf="!historiqueLoading && apercuHistorique.length > 0" class="space-y-3">
                <div
                  *ngFor="let item of apercuHistorique"
                  class="rounded-2xl border border-slate-100 bg-slate-50 p-4"
                >
                  <div class="flex items-start justify-between gap-3">
                    <div class="min-w-0">
                      <div class="flex flex-wrap items-center gap-2">
                        <span
                          class="rounded-full px-2.5 py-1 text-[11px] font-bold"
                          [ngClass]="badgeClass(item.action)"
                        >
                          {{ actionCategory(item.action) }}
                        </span>

                        <p class="text-sm font-bold text-slate-900">{{ prettyAction(item.action) }}</p>
                      </div>

                      <p class="mt-2 text-xs text-slate-500">
                        {{ item.actionDate | date:'dd/MM/yyyy HH:mm' }}
                        <span *ngIf="item.actor">• {{ item.actor }}</span>
                      </p>

                      <p *ngIf="item.details" class="mt-2 text-sm leading-6 text-slate-700">
                        {{ item.details }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div *ngIf="showHistoriqueComplet" class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div class="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 class="text-2xl font-black text-slate-900">🧾 Historique complet</h2>
                <p class="text-sm text-slate-500">Timeline détaillée, filtres et pagination dynamique.</p>
              </div>

              <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                <input
                  [(ngModel)]="searchTerm"
                  placeholder="🔎 Recherche"
                  class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400"
                />

                <input
                  [(ngModel)]="actorFilter"
                  placeholder="👤 Acteur"
                  class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400"
                />

                <select
                  [(ngModel)]="selectedTab"
                  class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400"
                >
                  <option value="ALL">🧩 Toutes les actions</option>
                  <option value="DOSSIER">📁 Dossier</option>
                  <option value="STATUT">🚦 Statut</option>
                  <option value="DOCUMENT">📎 Document</option>
                </select>

                <button
                  (click)="applyHistoriqueFilters()"
                  class="inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
                >
                  <span>🔍</span>
                  <span>Filtrer</span>
                </button>

                <button
                  (click)="resetHistoriqueFilters()"
                  class="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50"
                >
                  <span>♻️</span>
                  <span>Réinitialiser</span>
                </button>
              </div>
            </div>

            <div *ngIf="historiquePageLoading" class="rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500">
              Chargement de l’historique paginé...
            </div>

            <div *ngIf="!historiquePageLoading && groupedHistorique.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
              Aucun élément historique trouvé.
            </div>

            <div *ngIf="!historiquePageLoading && groupedHistorique.length > 0" class="space-y-6">
              <div *ngFor="let group of groupedHistorique" class="space-y-3">
                <div class="sticky top-0 z-10 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-bold text-white shadow-sm">
                  {{ group.label }}
                </div>

                <div
                  *ngFor="let item of group.items"
                  class="rounded-2xl border border-slate-100 bg-slate-50 p-4"
                >
                  <div class="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div class="min-w-0">
                      <div class="flex flex-wrap items-center gap-2">
                        <span
                          class="rounded-full px-2.5 py-1 text-[11px] font-bold"
                          [ngClass]="badgeClass(item.action)"
                        >
                          {{ actionCategory(item.action) }}
                        </span>

                        <p class="text-sm font-bold text-slate-900">{{ prettyAction(item.action) }}</p>
                      </div>

                      <p class="mt-2 text-xs text-slate-500">
                        {{ item.actionDate | date:'dd/MM/yyyy HH:mm' }}
                        <span *ngIf="item.actor">• {{ item.actor }}</span>
                      </p>

                      <p *ngIf="item.details" class="mt-2 text-sm leading-6 text-slate-700">
                        {{ item.details }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div class="flex flex-col gap-4 border-t border-slate-100 pt-4 md:flex-row md:items-center md:justify-between">
                <p class="text-sm text-slate-600">
                  Page <span class="font-bold">{{ historiquePageNumber + 1 }}</span> / <span class="font-bold">{{ historiquePageTotalPages }}</span>
                  • Total : <span class="font-bold">{{ historiqueTotal }}</span>
                </p>

                <div class="flex flex-wrap gap-2">
                  <button
                    (click)="prevHistoriquePage()"
                    [disabled]="historiquePageNumber === 0"
                    class="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    ⬅ Précédent
                  </button>

                  <button
                    (click)="nextHistoriquePage()"
                    [disabled]="historiquePageLast"
                    class="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Suivant ➡
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap justify-between gap-3">
            <a
              routerLink="/dossiers"
              class="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <span>⬅️</span>
              <span>Retour à la liste</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DossierDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dossierService = inject(DossierService);
  private readonly documentService = inject(DossierDocumentService);

  dossierId!: number;
  dossier?: Dossier;

  documents: DossierDocument[] = [];
  historique: DossierHistorique[] = [];
  apercuHistorique: DossierHistorique[] = [];

  loading = false;
  uploading = false;
  historiqueLoading = false;
  historiquePageLoading = false;
  deletingDossier = false;

  showHistoriqueComplet = false;

  searchTerm = '';
  actorFilter = '';
  selectedTab: HistoriqueTab = 'ALL';

  historiquePageNumber = 0;
  historiquePageSize = 10;
  historiquePageTotalPages = 0;
  historiquePageLast = true;
  historiqueTotal = 0;

  historiqueSortBy = 'actionDate';
  historiqueSortDir: 'asc' | 'desc' = 'desc';

  groupedHistorique: Array<{ label: string; items: DossierHistorique[] }> = [];

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.router.navigate(['/dossiers']);
      return;
    }

    this.dossierId = Number(id);
    this.loadAll();
  }

  get completionState(): CompletionState {
    return this.computeCompletionState();
  }

  passedChecksCount(): number {
    return this.completionState.checks.filter(check => check.passed).length;
  }

  failedChecks(): CompletionCheck[] {
    return this.completionState.checks.filter(check => !check.passed);
  }

  loadAll(): void {
    this.loading = true;

    this.dossierService.getById(this.dossierId).subscribe({
      next: (data: Dossier) => {
        this.dossier = data;
        this.loading = false;
      },
      error: (err: unknown) => {
        console.error('Erreur chargement dossier', err);
        this.loading = false;
        alert('Erreur lors du chargement du dossier');
      }
    });

    this.loadDocuments();
    this.loadHistoriqueSimple();
    this.loadHistoriqueApercu();
  }

  loadDocuments(): void {
    this.documentService.getByDossier(this.dossierId).subscribe({
      next: (data: DossierDocument[]) => {
        this.documents = data ?? [];
      },
      error: (err: unknown) => {
        console.error('Erreur chargement documents', err);
        this.documents = [];
      }
    });
  }

  loadHistoriqueSimple(): void {
    this.historiqueLoading = true;

    this.dossierService.getHistorique(this.dossierId).subscribe({
      next: (data: DossierHistorique[] | null) => {
        this.historique = Array.isArray(data) ? data : [];
        this.historiqueTotal = this.historique.length;
        this.historiqueLoading = false;
      },
      error: (err: unknown) => {
        console.error('Erreur chargement historique', err);
        this.historique = [];
        this.historiqueLoading = false;
      }
    });
  }

  loadHistoriqueApercu(): void {
    this.dossierService.getHistoriqueApercu(this.dossierId).subscribe({
      next: (data: DossierHistorique[] | null) => {
        this.apercuHistorique = Array.isArray(data) ? data : [];
      },
      error: (err: unknown) => {
        console.error('Erreur chargement aperçu historique', err);
        this.apercuHistorique = [];
      }
    });
  }

  loadHistoriquePage(): void {
    this.historiquePageLoading = true;

    this.dossierService.getHistoriquePage(this.dossierId, {
      action: this.mapTabToActionFilter(this.selectedTab),
      actor: this.actorFilter,
      search: this.searchTerm,
      page: this.historiquePageNumber,
      size: this.historiquePageSize,
      sortBy: this.historiqueSortBy,
      sortDir: this.historiqueSortDir
    }).subscribe({
      next: (res: PageResponse<DossierHistorique> & { page?: number; number?: number; last?: boolean }) => {
        const content = Array.isArray(res.content) ? res.content : [];
        this.groupedHistorique = this.groupHistoriqueByDate(content);
        this.historiquePageNumber = res.page ?? res.number ?? 0;
        this.historiquePageSize = res.size ?? 10;
        this.historiquePageTotalPages = res.totalPages ?? 0;
        this.historiquePageLast = res.last ?? true;
        this.historiqueTotal = res.totalElements ?? this.historiqueTotal;
        this.historiquePageLoading = false;
      },
      error: (err: unknown) => {
        console.error('Erreur historique paginé', err);
        this.groupedHistorique = [];
        this.historiquePageLoading = false;
      }
    });
  }

  toggleHistoriqueComplet(): void {
    this.showHistoriqueComplet = !this.showHistoriqueComplet;

    if (this.showHistoriqueComplet) {
      this.historiquePageNumber = 0;
      this.loadHistoriquePage();
    }
  }

  applyHistoriqueFilters(): void {
    this.historiquePageNumber = 0;
    this.loadHistoriquePage();
  }

  resetHistoriqueFilters(): void {
    this.searchTerm = '';
    this.actorFilter = '';
    this.selectedTab = 'ALL';
    this.historiqueSortBy = 'actionDate';
    this.historiqueSortDir = 'desc';
    this.historiquePageNumber = 0;
    this.loadHistoriquePage();
  }

  prevHistoriquePage(): void {
    if (this.historiquePageNumber <= 0) {
      return;
    }

    this.historiquePageNumber--;
    this.loadHistoriquePage();
  }

  nextHistoriquePage(): void {
    if (this.historiquePageLast) {
      return;
    }

    this.historiquePageNumber++;
    this.loadHistoriquePage();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0];

    if (!file) {
      return;
    }

    this.uploading = true;

    this.documentService.upload(this.dossierId, file).subscribe({
      next: () => {
        this.uploading = false;
        input.value = '';
        this.loadDocuments();
        this.loadHistoriqueSimple();
        this.loadHistoriqueApercu();
        if (this.showHistoriqueComplet) {
          this.loadHistoriquePage();
        }
        this.refreshDossier();
        alert('Document ajouté avec succès');
      },
      error: (err: unknown) => {
        console.error('Erreur upload document', err);
        this.uploading = false;
        input.value = '';
        alert('Erreur lors de l’ajout du document');
      }
    });
  }

  downloadDocument(doc: DossierDocument): void {
    if (!doc.id) {
      alert('Document introuvable');
      return;
    }

    this.documentService.download(doc.id).subscribe({
      next: (blob: Blob) => this.downloadBlob(blob, doc.originalFileName || 'document'),
      error: () => alert('Erreur lors du téléchargement du document')
    });
  }

  deleteDocument(doc: DossierDocument): void {
    if (!doc.id) {
      alert('Document introuvable');
      return;
    }

    const confirmed = confirm('Voulez-vous vraiment supprimer ce document ?');
    if (!confirmed) {
      return;
    }

    this.documentService.remove(doc.id).subscribe({
      next: () => {
        this.loadDocuments();
        this.loadHistoriqueSimple();
        this.loadHistoriqueApercu();
        if (this.showHistoriqueComplet) {
          this.loadHistoriquePage();
        }
        this.refreshDossier();
        alert('Document supprimé avec succès');
      },
      error: () => alert('Erreur lors de la suppression du document')
    });
  }

  exportPdf(): void {
    this.dossierService.exportPdf(this.dossierId).subscribe({
      next: (blob: Blob) => this.downloadBlob(blob, 'dossier-' + this.dossierId + '.pdf'),
      error: () => alert('Erreur lors de l’export PDF')
    });
  }

  exportExcel(): void {
    this.dossierService.exportExcel(this.dossierId).subscribe({
      next: (blob: Blob) => this.downloadBlob(blob, 'dossier-' + this.dossierId + '.xlsx'),
      error: () => alert('Erreur lors de l’export Excel')
    });
  }

  goToEdit(): void {
    this.router.navigate(['/dossiers', this.dossierId, 'edit']);
  }

  deleteDossier(): void {
    if (!this.dossierId) {
      return;
    }

    const confirmed = confirm('Voulez-vous vraiment supprimer ce dossier ?');
    if (!confirmed) {
      return;
    }

    this.deletingDossier = true;

    this.dossierService.delete(this.dossierId).subscribe({
      next: () => {
        this.deletingDossier = false;
        alert('Dossier supprimé avec succès');
        this.router.navigate(['/dossiers']);
      },
      error: (err: { status?: number }) => {
        this.deletingDossier = false;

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

  refreshDossier(): void {
    this.dossierService.getById(this.dossierId).subscribe({
      next: (data: Dossier) => {
        this.dossier = data;
      },
      error: (err: unknown) => {
        console.error('Erreur refresh dossier', err);
      }
    });
  }

  downloadBlob(blob: Blob, fileName: string): void {
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    window.URL.revokeObjectURL(url);
  }

  formatFileSize(size?: number): string {
    if (!size || size <= 0) {
      return '0 B';
    }

    const units = ['B', 'KB', 'MB', 'GB'];
    let value = size;
    let unitIndex = 0;

    while (value >= 1024 && unitIndex < units.length - 1) {
      value /= 1024;
      unitIndex++;
    }

    return `${value.toFixed(unitIndex === 0 ? 0 : 2)} ${units[unitIndex]}`;
  }

  actionCategory(action?: string): string {
    const value = (action || '').toLowerCase();

    if (value.includes('document')) return '📎 Document';
    if (value.includes('status') || value.includes('statut')) return '🚦 Statut';
    if (value.includes('create') || value.includes('update') || value.includes('dossier')) return '📁 Dossier';

    return '⚡ Action';
  }

  badgeClass(action?: string): string {
    const value = (action || '').toLowerCase();

    if (value.includes('document')) return 'bg-blue-100 text-blue-700';
    if (value.includes('status') || value.includes('statut')) return 'bg-amber-100 text-amber-700';
    if (value.includes('create') || value.includes('update') || value.includes('dossier')) return 'bg-emerald-100 text-emerald-700';

    return 'bg-slate-200 text-slate-700';
  }

  prettyAction(action?: string): string {
    const value = action || '';

    switch (value) {
      case 'CREATE_DOSSIER':
      case 'CREATION_DOSSIER':
        return 'Création du dossier';
      case 'UPDATE_DOSSIER':
      case 'MODIFICATION_DOSSIER':
        return 'Modification du dossier';
      case 'STATUS_CHANGED':
      case 'CHANGEMENT_STATUT':
        return 'Changement du statut';
      case 'UPLOAD_DOCUMENT':
      case 'AJOUT_DOCUMENT':
        return 'Ajout de document';
      case 'DOWNLOAD_DOCUMENT':
      case 'TELECHARGEMENT_DOCUMENT':
        return 'Téléchargement de document';
      case 'DELETE_DOCUMENT':
      case 'SUPPRESSION_DOCUMENT':
        return 'Suppression de document';
      default:
        return value.replace(/_/g, ' ');
    }
  }

  getSmartBadge(dossier: Dossier): BadgeState {
    return DossierBadgeUtil.getBadge(dossier);
  }

  getDetailBadgeClasses(dossier: Dossier): string {
    const badge = this.getSmartBadge(dossier);

    switch (badge.tone) {
      case 'emerald':
        return 'bg-emerald-400/15 text-emerald-100 ring-emerald-300/20';
      case 'amber':
        return 'bg-amber-400/15 text-amber-100 ring-amber-300/20';
      case 'rose':
        return 'bg-rose-400/15 text-rose-100 ring-rose-300/20';
      default:
        return 'bg-white/15 text-slate-100 ring-white/20';
    }
  }

  getStagnationState(): StagnationState {
    if (!this.dossier) {
      return {
        code: 'UNKNOWN' as StagnationState['code'],
        label: 'Indéterminé',
        shortLabel: 'Inconnu',
        icon: '❔',
        tone: 'slate',
        cssClass: 'bg-slate-100 text-slate-700 ring-slate-200',
        reason: 'Impossible de calculer la stagnation.',
        inactivityDays: 0,
        lastActivityType: 'UNKNOWN' as StagnationState['lastActivityType'],
        suggestedAction: 'Vérifier les données du dossier.',
        lastActivityAt: new Date().toISOString()
      };
    }

    return DossierStagnationUtil.getState(this.dossier);
  }

  getStagnationCardClass(): string {
    switch (this.getStagnationState().tone) {
      case 'emerald':
        return 'border-emerald-200 bg-emerald-50';
      case 'amber':
        return 'border-amber-200 bg-amber-50';
      case 'rose':
        return 'border-rose-200 bg-rose-50';
      default:
        return 'border-slate-200 bg-slate-50';
    }
  }

  getLastActivityTypeLabel(): string {
    return DossierStagnationUtil.getActivityTypeLabel(this.getStagnationState().lastActivityType);
  }

  getCompletionBarClass(): string {
    switch (this.completionState.color) {
      case 'cyan':
        return 'bg-cyan-500';
      case 'emerald':
        return 'bg-emerald-500';
      case 'amber':
        return 'bg-amber-500';
      default:
        return 'bg-rose-500';
    }
  }

  getCompletionBadgeClass(): string {
    switch (this.completionState.color) {
      case 'cyan':
        return 'bg-cyan-100 text-cyan-700 ring-cyan-200';
      case 'emerald':
        return 'bg-emerald-100 text-emerald-700 ring-emerald-200';
      case 'amber':
        return 'bg-amber-100 text-amber-700 ring-amber-200';
      default:
        return 'bg-rose-100 text-rose-700 ring-rose-200';
    }
  }

  getCheckStickerClass(passed: boolean): string {
    return passed
      ? 'bg-emerald-100 text-emerald-700 ring-emerald-200'
      : 'bg-rose-100 text-rose-700 ring-rose-200';
  }

  private computeCompletionState(): CompletionState {
    if (!this.dossier) {
      return {
        score: 0,
        level: 'LOW',
        label: 'Faible',
        color: 'rose',
        missingFields: [],
        checks: []
      };
    }

    const checks: CompletionCheck[] = [
      this.buildCheck('base', 'Base dossier valide', 'Base', 10, this.evaluateBaseQuality()),
      this.buildCheck('description-quality', 'Description qualitative', 'Description', 20, this.evaluateDescriptionQuality()),
      this.buildCheck('document-quality', 'Qualité documentaire', 'Qualité doc', 30, this.evaluateDocumentQuality()),
      this.buildCheck('tracking-quality', 'Traçabilité du suivi', 'Suivi', 20, this.evaluateTrackingQuality()),
      this.buildCheck('status-consistency', 'Cohérence du statut', 'Statut', 20, this.evaluateStatusConsistency())
    ];

    const total = checks.reduce((sum, check) => sum + check.score, 0);

    return {
      score: Math.min(100, Math.max(0, total)),
      level: this.resolveCompletionLevel(total),
      label: this.resolveCompletionLabel(total),
      color: this.resolveCompletionColor(total),
      missingFields: checks.filter(check => !check.passed).map(check => check.label),
      checks
    };
  }

  private buildCheck(
    key: string,
    label: string,
    shortLabel: string,
    points: number,
    result: { score: number; hint: string }
  ): CompletionCheck {
    const safeScore = Math.max(0, Math.min(points, Math.round(result.score)));
    return {
      key,
      label,
      shortLabel,
      points,
      score: safeScore,
      passed: safeScore >= Math.ceil(points * 0.6),
      hint: result.hint
    };
  }

  private evaluateBaseQuality(): { score: number; hint: string } {
    const fields = [
      { value: this.dossier?.reference, label: 'référence' },
      { value: this.dossier?.titre, label: 'titre' },
      { value: this.dossier?.demandeur, label: 'demandeur' },
      { value: this.dossier?.defendeur, label: 'défendeur' },
      { value: this.dossier?.juridiction, label: 'juridiction' },
      { value: this.dossier?.description, label: 'description' },
      { value: (this.dossier as { status?: string })?.status, label: 'statut' }
    ];

    const filledCount = fields.filter(field => String(field.value ?? '').trim().length > 0).length;
    const score = Math.round((filledCount / fields.length) * 10);

    if (filledCount === fields.length) {
      return {
        score,
        hint: 'Tous les champs essentiels du dossier sont présents.'
      };
    }

    const missing = fields
      .filter(field => String(field.value ?? '').trim().length === 0)
      .map(field => field.label)
      .join(', ');

    return {
      score,
      hint: `Champs encore faibles ou absents : ${missing}.`
    };
  }

  private evaluateDescriptionQuality(): { score: number; hint: string } {
    const text = String(this.dossier?.description || '').trim();

    if (!text) {
      return {
        score: 0,
        hint: 'Description absente.'
      };
    }

    const normalized = this.normalizeText(text);
    const words = normalized.split(/\s+/).filter(Boolean);
    const wordCount = words.length;

    const legalKeywords = [
      'contrat', 'requete', 'requête', 'tribunal', 'jugement', 'demandeur',
      'defendeur', 'défendeur', 'litige', 'plainte', 'decision', 'décision',
      'procedure', 'procédure', 'indemnite', 'indemnité', 'prejudice', 'préjudice',
      'faits', 'audience', 'appel', 'cour', 'responsabilite', 'responsabilité'
    ];

    const structureKeywords = [
      'faits', 'contexte', 'objet', 'procedure', 'procédure',
      'demande', 'situation', 'historique', 'analyse', 'decision', 'décision'
    ];

    const legalHits = legalKeywords.filter(keyword => normalized.includes(keyword)).length;
    const structureHits = structureKeywords.filter(keyword => normalized.includes(keyword)).length;
    const hasSentence = /[.!?؛]/.test(text);
    const hasEnoughLength = wordCount >= 40;
    const veryRich = wordCount >= 90;

    let score = 0;
    if (wordCount >= 15) score += 5;
    if (hasEnoughLength) score += 5;
    if (veryRich) score += 3;
    if (legalHits >= 2) score += 4;
    if (legalHits >= 4) score += 2;
    if (structureHits >= 2) score += 1;
    if (hasSentence) score += 0;

    score = Math.min(20, score);

    if (score >= 17) {
      return {
        score,
        hint: 'Description riche, juridique, structurée et exploitable.'
      };
    }

    if (score >= 11) {
      return {
        score,
        hint: 'Description correcte, mais peut être enrichie avec plus de faits, contexte ou vocabulaire métier.'
      };
    }

    return {
      score,
      hint: 'Description trop courte, trop générique ou pas assez précise.'
    };
  }

  private evaluateDocumentQuality(): { score: number; hint: string } {
    if (!this.dossier) {
      return { score: 0, hint: 'Dossier indisponible.' };
    }

    if (!this.documents.length) {
      return { score: 0, hint: 'Aucun document associé au dossier.' };
    }

    const usefulTypes = ['pdf', 'word', 'document', 'image', 'excel', 'sheet', 'jpeg', 'jpg', 'png'];
    const legalNameKeywords = [
      'jugement', 'requete', 'requête', 'plainte', 'contrat', 'piece', 'pièce',
      'pv', 'preuve', 'decision', 'décision', 'ordonnance', 'courrier',
      'assignation', 'conclusion', 'appel', 'memoire', 'mémoire'
    ];

    const dossierWords = this.extractRelevantWords([
      this.dossier.reference,
      this.dossier.titre,
      this.dossier.demandeur,
      this.dossier.defendeur,
      this.dossier.juridiction
    ].join(' '));

    let usefulTypeCount = 0;
    let legalNameCount = 0;
    let linkedToCaseCount = 0;

    for (const doc of this.documents) {
      const contentType = String(doc.contentType || '').toLowerCase();
      const fileName = this.normalizeText(String(doc.originalFileName || ''));

      if (usefulTypes.some(type => contentType.includes(type))) {
        usefulTypeCount++;
      }

      if (legalNameKeywords.some(keyword => fileName.includes(keyword))) {
        legalNameCount++;
      }

      if (dossierWords.some(word => fileName.includes(word))) {
        linkedToCaseCount++;
      }
    }

    const hasPrimaryDocument = this.documents.some(doc => (doc as { isPrincipal?: boolean })?.isPrincipal === true);
    const enoughVolume = this.documents.length >= 2;
    const strongVolume = this.documents.length >= 4;

    let score = 0;
    if (usefulTypeCount >= 1) score += 8;
    if (legalNameCount >= 1) score += 7;
    if (linkedToCaseCount >= 1) score += 7;
    if (enoughVolume) score += 4;
    if (strongVolume || hasPrimaryDocument) score += 4;

    score = Math.min(30, score);

    if (score >= 24) {
      return {
        score,
        hint: 'Les documents semblent pertinents, bien typés et liés au dossier.'
      };
    }

    if (score >= 16) {
      return {
        score,
        hint: 'Les documents sont présents mais la pertinence ou la richesse documentaire peut être renforcée.'
      };
    }

    return {
      score,
      hint: 'Documents trop génériques, peu nombreux ou mal reliés au dossier.'
    };
  }

  private evaluateTrackingQuality(): { score: number; hint: string } {
    const totalHistory = this.historiqueTotal || this.historique.length || this.apercuHistorique.length;
    const recentUpdate = this.isRecentlyUpdated(this.dossier?.updatedAt, 45);
    const veryRecentUpdate = this.isRecentlyUpdated(this.dossier?.updatedAt, 15);

    let score = 0;
    if (totalHistory >= 1) score += 6;
    if (totalHistory >= 3) score += 6;
    if (totalHistory >= 6) score += 3;
    if (recentUpdate) score += 3;
    if (veryRecentUpdate) score += 2;

    score = Math.min(20, score);

    if (score >= 15) {
      return {
        score,
        hint: 'Le suivi est traçable, vivant et suffisamment documenté dans l’historique.'
      };
    }

    if (score >= 9) {
      return {
        score,
        hint: 'Le suivi existe mais reste moyen ou pas assez récent.'
      };
    }

    return {
      score,
      hint: 'Historique faible, trop ancien ou peu exploitable.'
    };
  }

  private evaluateStatusConsistency(): { score: number; hint: string } {
    if (!this.dossier) {
      return { score: 0, hint: 'Statut non disponible.' };
    }

    const status = String((this.dossier as { status?: string })?.status || '').toUpperCase();
    const docCount = this.documents.length;
    const historyCount = this.historiqueTotal || this.historique.length || this.apercuHistorique.length;
    const descriptionScore = this.evaluateDescriptionQuality().score;
    const stagnationDays = this.getStagnationState().inactivityDays;
    const recent = this.isRecentlyUpdated(this.dossier.updatedAt, 45);

    let score = 0;
    let hint = 'Le statut semble peu cohérent avec les données réelles.';

    switch (status) {
      case 'EN_COURS':
        if (descriptionScore >= 12) score += 5;
        if (historyCount >= 2) score += 7;
        if (recent) score += 4;
        if (stagnationDays <= 60) score += 4;
        hint = score >= 12
          ? 'Statut EN_COURS cohérent avec une activité visible et un dossier vivant.'
          : 'EN_COURS devrait montrer une activité récente et des traces métier plus fortes.';
        break;

      case 'EN_ATTENTE':
        if (descriptionScore >= 10) score += 5;
        if (docCount >= 1) score += 6;
        if (historyCount >= 1) score += 5;
        if (stagnationDays >= 10) score += 4;
        hint = score >= 12
          ? 'Statut EN_ATTENTE cohérent avec un dossier préparé mais moins actif.'
          : 'EN_ATTENTE devrait au moins avoir des pièces, une description claire ou une trace de suivi.';
        break;

      case 'ARCHIVE':
        if (docCount >= 1) score += 8;
        if (historyCount >= 2) score += 8;
        if (descriptionScore >= 10) score += 4;
        hint = score >= 12
          ? 'Statut ARCHIVE cohérent avec un dossier clôturé, documenté et tracé.'
          : 'ARCHIVE devrait avoir davantage de documents et d’historique.';
        break;

      default:
        score = 0;
        hint = 'Statut non reconnu ou non exploitable pour l’analyse.';
        break;
    }

    score = Math.min(20, score);
    return { score, hint };
  }

  private normalizeText(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  private extractRelevantWords(text: string): string[] {
    return this.normalizeText(text)
      .split(/[^a-z0-9]+/i)
      .filter(word => word.length >= 4)
      .filter((word, index, array) => array.indexOf(word) === index)
      .slice(0, 30);
  }

  private isRecentlyUpdated(value: string | null | undefined, maxDays: number): boolean {
    if (!value) {
      return false;
    }

    const updatedAt = new Date(value);
    if (Number.isNaN(updatedAt.getTime())) {
      return false;
    }

    const now = new Date().getTime();
    const diffDays = (now - updatedAt.getTime()) / (1000 * 60 * 60 * 24);

    return diffDays <= maxDays;
  }

  private resolveCompletionLevel(score: number): CompletionState['level'] {
    if (score >= 90) return 'COMPLETE';
    if (score >= 70) return 'GOOD';
    if (score >= 40) return 'MEDIUM';
    return 'LOW';
  }

  private resolveCompletionLabel(score: number): string {
    if (score >= 90) return 'Excellent';
    if (score >= 70) return 'Bon';
    if (score >= 40) return 'Moyen';
    return 'Faible';
  }

  private resolveCompletionColor(score: number): CompletionState['color'] {
    if (score >= 90) return 'cyan';
    if (score >= 70) return 'emerald';
    if (score >= 40) return 'amber';
    return 'rose';
  }

  private mapTabToActionFilter(tab: HistoriqueTab): string {
    switch (tab) {
      case 'DOSSIER':
        return 'DOSSIER';
      case 'STATUT':
        return 'STATUT';
      case 'DOCUMENT':
        return 'DOCUMENT';
      default:
        return '';
    }
  }

  private groupHistoriqueByDate(items: DossierHistorique[]): Array<{ label: string; items: DossierHistorique[] }> {
    const grouped = new Map<string, DossierHistorique[]>();

    for (const item of items) {
      const date = item.actionDate ? new Date(item.actionDate) : new Date();
      const label = this.formatGroupDate(date);

      if (!grouped.has(label)) {
        grouped.set(label, []);
      }

      grouped.get(label)!.push(item);
    }

    return Array.from(grouped.entries()).map(([label, groupedItems]) => ({
      label,
      items: groupedItems
    }));
  }

  private formatGroupDate(date: Date): string {
    const today = new Date();
    const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const current = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    const diffMs = current.getTime() - target.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Aujourd’hui';
    if (diffDays === 1) return 'Hier';

    return target.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }
}