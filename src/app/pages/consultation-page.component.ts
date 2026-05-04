import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Consultation } from '../models/consultation.model';
import { ConsultationService } from '../services/consultation.service';

type PaymentFilter = 'ALL' | 'PAID' | 'UNPAID';
type RiskFilter = 'ALL' | 'AUCUN' | 'FAIBLE' | 'MOYEN' | 'ELEVE';

interface ConsultationFinancialSummaryLocal {
  totalCount: number;
  paidCount: number;
  unpaidCount: number;
  totalAmount: number;
  totalPaidAmount: number;
  totalOutstandingAmount: number;
  currentMonthAmount: number;
  currentMonthCount: number;
}

@Component({
  selector: 'app-consultation-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-full bg-slate-100 p-4 lg:p-8">
      <div class="mx-auto max-w-7xl space-y-6">

        <section class="overflow-hidden rounded-[34px] bg-gradient-to-r from-slate-950 via-emerald-950 to-slate-900 text-white shadow-2xl">
          <div class="grid gap-6 p-6 lg:grid-cols-[1.35fr_0.95fr] lg:p-8">
            <div>
              <div class="mb-4 flex flex-wrap items-center gap-3">
                <span class="inline-flex items-center gap-2 rounded-full bg-emerald-400/10 px-4 py-1.5 text-xs font-bold text-emerald-100 ring-1 ring-emerald-300/20">
                  <span>💼</span>
                  <span>Consultation & Billing Desk</span>
                </span>

                <span class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-slate-200">
                  <span>🧾</span>
                  <span>Facturation cabinet</span>
                </span>
              </div>

              <h1 class="text-3xl font-black tracking-tight lg:text-5xl">
                Suivre les consultations et les paiements
              </h1>

              <p class="mt-3 max-w-3xl text-sm text-slate-200 lg:text-base">
                Enregistre les consultations, repère les dossiers financiers sensibles,
                génère un reçu enrichi et identifie rapidement les relances prioritaires.
              </p>

              <div class="mt-5 flex flex-wrap gap-3">
                <span class="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-200">
                  📊 Vue financière
                </span>
                <span class="rounded-2xl border border-amber-400/20 bg-amber-400/10 px-4 py-2 text-sm font-medium text-amber-200">
                  ⚠️ Risque intelligent
                </span>
                <span class="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-200">
                  🧾 Reçu premium
                </span>
              </div>
            </div>

            <div class="rounded-[28px] border border-white/10 bg-white/5 p-5 backdrop-blur">
              <p class="text-sm font-bold uppercase tracking-[0.22em] text-slate-300">
                📈 Résumé instantané
              </p>

              <div class="mt-4 grid gap-3 sm:grid-cols-2">
                <div class="rounded-2xl bg-white/5 p-4">
                  <p class="text-xs text-slate-300">Consultations</p>
                  <p class="mt-2 text-2xl font-black">{{ summary.totalCount }}</p>
                </div>

                <div class="rounded-2xl bg-emerald-50/10 p-4">
                  <p class="text-xs text-emerald-200">Payées</p>
                  <p class="mt-2 text-2xl font-black text-emerald-100">{{ summary.paidCount }}</p>
                </div>

                <div class="rounded-2xl bg-rose-50/10 p-4">
                  <p class="text-xs text-rose-200">Non payées</p>
                  <p class="mt-2 text-2xl font-black text-rose-100">{{ summary.unpaidCount }}</p>
                </div>

                <div class="rounded-2xl bg-amber-50/10 p-4">
                  <p class="text-xs text-amber-200">Total global</p>
                  <p class="mt-2 text-2xl font-black text-amber-100">
                    {{ summary.totalAmount | number:'1.2-2' }}
                  </p>
                </div>

                <div class="rounded-2xl bg-cyan-50/10 p-4">
                  <p class="text-xs text-cyan-200">Encaissements</p>
                  <p class="mt-2 text-2xl font-black text-cyan-100">
                    {{ summary.totalPaidAmount | number:'1.2-2' }}
                  </p>
                </div>

                <div class="rounded-2xl bg-rose-50/10 p-4">
                  <p class="text-xs text-rose-200">À relancer</p>
                  <p class="mt-2 text-2xl font-black text-rose-100">
                    {{ summary.totalOutstandingAmount | number:'1.2-2' }}
                  </p>
                </div>

                <div class="rounded-2xl bg-white/5 p-4 sm:col-span-2">
                  <div class="mb-2 flex items-center justify-between">
                    <p class="text-sm font-semibold text-white">📅 Activité du mois</p>
                    <span class="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-slate-800">
                      {{ summary.currentMonthCount }} consultation(s)
                    </span>
                  </div>

                  <p class="text-xs leading-6 text-slate-200">
                    Montant du mois courant : {{ summary.currentMonthAmount | number:'1.2-2' }}
                  </p>
                </div>
              </div>

              <div class="mt-4 flex flex-wrap gap-3">
                <button
                  (click)="reloadAll()"
                  class="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-300/30 transition hover:bg-emerald-300"
                >
                  <span>🔄</span>
                  <span>Actualiser</span>
                </button>

                <button
                  (click)="clearFilters()"
                  class="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/15"
                >
                  <span>🧹</span>
                  <span>Effacer filtres</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <div class="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <section class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div class="mb-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 class="text-2xl font-black text-slate-900">➕ Nouvelle consultation</h2>
                <p class="text-sm text-slate-500">
                  Enregistre la consultation et son état financier.
                </p>
              </div>

              <span class="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-xs font-bold text-emerald-700">
                <span>💳</span>
                <span>Saisie structurée</span>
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
                [(ngModel)]="form.clientName"
                name="clientName"
                placeholder="Nom du client"
                class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-400"
                required
              />

              <input
                [(ngModel)]="form.clientEmail"
                name="clientEmail"
                type="email"
                placeholder="Email du client"
                class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-400"
              />

              <input
                [(ngModel)]="form.amount"
                name="amount"
                type="number"
                step="0.01"
                placeholder="Montant"
                class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-400"
                required
              />

              <input
                [(ngModel)]="form.consultationDate"
                name="consultationDate"
                type="date"
                class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-400"
                required
              />

              <input
                [(ngModel)]="form.paymentMethod"
                name="paymentMethod"
                placeholder="Méthode de paiement"
                class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-400"
              />

              <input
                [(ngModel)]="form.dossierId"
                name="dossierId"
                type="number"
                placeholder="ID dossier (optionnel)"
                class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-400"
              />

              <textarea
                [(ngModel)]="form.notes"
                name="notes"
                rows="4"
                placeholder="Notes"
                class="md:col-span-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-400"
              ></textarea>

              <label class="md:col-span-2 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700">
                <input
                  [(ngModel)]="form.paid"
                  name="paid"
                  type="checkbox"
                  class="h-4 w-4 rounded border-slate-300 text-emerald-600"
                />
                Consultation déjà payée
              </label>

              <div class="md:col-span-2 flex justify-end">
                <button
                  type="submit"
                  [disabled]="saving"
                  class="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-50"
                >
                  <span>💾</span>
                  <span>{{ saving ? 'Enregistrement...' : 'Enregistrer consultation' }}</span>
                </button>
              </div>
            </form>
          </section>

          <section class="space-y-6">
            <section class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
              <div class="mb-5 flex items-center justify-between gap-3">
                <div>
                  <h2 class="text-2xl font-black text-slate-900">🧾 Reçu sélectionné</h2>
                  <p class="text-sm text-slate-500">Aperçu premium du reçu.</p>
                </div>
                <span class="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
                  Document
                </span>
              </div>

              <div class="min-h-[420px] rounded-[26px] border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-6 shadow-inner">
                <div *ngIf="selectedReceiptText || selectedReceiptHtml; else emptyReceipt" class="space-y-5">
                  <div class="flex items-center justify-between border-b border-slate-200 pb-4">
                    <div>
                      <p class="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Cabinet</p>
                      <h3 class="mt-1 text-xl font-black text-slate-900">Reçu de consultation</h3>
                    </div>

                    <div class="flex gap-2">
                      <button
                        type="button"
                        (click)="printReceipt()"
                        class="rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
                      >
                        Imprimer
                      </button>
                    </div>
                  </div>

                  <div *ngIf="receiptMode === 'html' && selectedReceiptHtml; else textReceipt">
                    <div
                      class="rounded-2xl border border-slate-200 bg-white p-4"
                      [innerHTML]="selectedReceiptHtml">
                    </div>
                  </div>

                  <ng-template #textReceipt>
                    <pre class="whitespace-pre-wrap rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-7 text-slate-700">{{ selectedReceiptText }}</pre>
                  </ng-template>

                  <div class="flex justify-end gap-2">
                    <button
                      type="button"
                      (click)="receiptMode = 'html'"
                      class="rounded-full px-4 py-2 text-xs font-bold"
                      [ngClass]="receiptMode === 'html' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'"
                    >
                      Vue HTML
                    </button>
                    <button
                      type="button"
                      (click)="receiptMode = 'text'"
                      class="rounded-full px-4 py-2 text-xs font-bold"
                      [ngClass]="receiptMode === 'text' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'"
                    >
                      Vue texte
                    </button>
                  </div>
                </div>

                <ng-template #emptyReceipt>
                  <div class="flex h-full min-h-[360px] flex-col items-center justify-center text-center">
                    <div class="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-2xl">
                      🧾
                    </div>
                    <p class="text-lg font-black text-slate-900">Aucun reçu sélectionné</p>
                    <p class="mt-2 max-w-md text-sm leading-6 text-slate-500">
                      Clique sur “Générer reçu” dans la liste pour afficher ici un document prêt à être présenté.
                    </p>
                  </div>
                </ng-template>
              </div>
            </section>

            <section class="rounded-[28px] border border-rose-200 bg-gradient-to-br from-rose-50 to-white p-6 shadow-sm">
              <div class="mb-4 flex items-center justify-between">
                <div>
                  <h2 class="text-xl font-black text-slate-900">⚠️ Relances prioritaires</h2>
                  <p class="text-sm text-slate-500">Consultations à surveiller ou relancer.</p>
                </div>
                <span class="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700">
                  {{ followUps.length }}
                </span>
              </div>

              <div class="space-y-3">
                <div
                  *ngFor="let item of followUps.slice(0, 5)"
                  class="rounded-2xl border border-rose-100 bg-white p-4"
                >
                  <div class="flex items-start justify-between gap-3">
                    <div class="min-w-0">
                      <p class="text-sm font-black text-slate-900">{{ item.clientName }}</p>
                      <p class="mt-1 text-xs text-slate-500">
                        {{ item.amount | number:'1.2-2' }} · {{ item.consultationDate | date:'dd/MM/yyyy' }}
                      </p>
                      <p class="mt-2 text-xs font-semibold" [ngClass]="riskTextClass(item.riskLevel)">
                        Risque : {{ item.riskLevel || 'FAIBLE' }}
                      </p>
                      <p *ngIf="item.financeHint" class="mt-1 text-xs text-slate-600">
                        {{ item.financeHint }}
                      </p>
                    </div>

                    <button
                      type="button"
                      (click)="generateReceipt(item)"
                      class="rounded-full bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800"
                    >
                      Reçu
                    </button>
                  </div>
                </div>

                <div *ngIf="followUps.length === 0" class="rounded-2xl border border-dashed border-rose-200 bg-white p-4 text-center text-sm text-slate-500">
                  Aucune relance critique actuellement.
                </div>
              </div>
            </section>
          </section>
        </div>

        <section class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div class="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 class="text-2xl font-black text-slate-900">📚 Historique des consultations</h2>
              <p class="text-sm text-slate-500">Analyse, filtres, risque et actions de facturation.</p>
            </div>

            <span class="inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2 text-xs font-bold text-amber-700">
              <span>💰</span>
              <span>Vision métier</span>
            </span>
          </div>

          <div class="grid gap-4 lg:grid-cols-[1.1fr_0.8fr_0.8fr_0.8fr_auto]">
            <input
              [(ngModel)]="searchTerm"
              name="searchTerm"
              placeholder="Rechercher client, email, reçu, notes..."
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-400"
            />

            <select
              [(ngModel)]="paymentFilter"
              name="paymentFilter"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-400"
            >
              <option value="ALL">Tous paiements</option>
              <option value="PAID">Payées</option>
              <option value="UNPAID">Non payées</option>
            </select>

            <select
              [(ngModel)]="riskFilter"
              name="riskFilter"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-400"
            >
              <option value="ALL">Tous risques</option>
              <option value="AUCUN">Aucun</option>
              <option value="FAIBLE">Faible</option>
              <option value="MOYEN">Moyen</option>
              <option value="ELEVE">Élevé</option>
            </select>

            <select
              [(ngModel)]="sortMode"
              name="sortMode"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-400"
            >
              <option value="newest">Plus récentes</option>
              <option value="oldest">Plus anciennes</option>
              <option value="amount-desc">Montant décroissant</option>
              <option value="amount-asc">Montant croissant</option>
              <option value="risk-desc">Risque décroissant</option>
            </select>

            <button
              type="button"
              (click)="clearFilters()"
              class="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
            >
              Effacer
            </button>
          </div>

          <div class="mt-6 space-y-4">
            <div
              *ngFor="let item of filteredConsultations"
              class="rounded-[26px] border p-5 shadow-sm transition hover:-translate-y-0.5 hover:bg-white"
              [ngClass]="item.paid ? 'border-slate-200 bg-slate-50' : 'border-rose-200 bg-rose-50/40'"
            >
              <div class="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <p class="text-base font-black text-slate-900">{{ item.clientName }}</p>

                    <span class="rounded-full px-2.5 py-1 text-[11px] font-bold" [ngClass]="paymentBadgeClass(item.paid)">
                      {{ item.paid ? 'Payée' : 'Non payée' }}
                    </span>

                    <span class="rounded-full px-2.5 py-1 text-[11px] font-bold" [ngClass]="riskBadgeClass(item.riskLevel)">
                      Risque {{ item.riskLevel || 'FAIBLE' }}
                    </span>

                    <span class="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-700">
                      {{ item.amount | number:'1.2-2' }}
                    </span>
                  </div>

                  <div class="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                    <span *ngIf="item.clientEmail">📧 {{ item.clientEmail }}</span>
                    <span *ngIf="item.consultationDate">📅 {{ item.consultationDate | date:'dd/MM/yyyy' }}</span>
                    <span *ngIf="item.paymentMethod">💳 {{ item.paymentMethod }}</span>
                    <span *ngIf="item.receiptNumber">🧾 {{ item.receiptNumber }}</span>
                    <span *ngIf="item.createdByName">🧑 {{ item.createdByName }}</span>
                    <span *ngIf="item.daysPending !== undefined">⏳ {{ item.daysPending }} jour(s)</span>
                  </div>

                  <p *ngIf="item.notes" class="mt-3 text-sm leading-7 text-slate-600">
                    {{ item.notes }}
                  </p>

                  <div *ngIf="item.financeHint" class="mt-3 rounded-xl bg-white px-3 py-2 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                    {{ item.financeHint }}
                  </div>
                </div>

                <div class="flex flex-wrap gap-2">
                  <button
                    type="button"
                    (click)="generateReceipt(item)"
                    class="rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
                  >
                    Générer reçu
                  </button>
                </div>
              </div>
            </div>

            <div *ngIf="filteredConsultations.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
              Aucune consultation trouvée pour les filtres actuels.
            </div>
          </div>
        </section>
      </div>
    </div>
  `
})
export class ConsultationPageComponent implements OnInit {
  private readonly consultationService = inject(ConsultationService);

  saving = false;
  success = '';
  error = '';

  consultations: Consultation[] = [];
  followUps: Consultation[] = [];

  summary: ConsultationFinancialSummaryLocal = {
    totalCount: 0,
    paidCount: 0,
    unpaidCount: 0,
    totalAmount: 0,
    totalPaidAmount: 0,
    totalOutstandingAmount: 0,
    currentMonthAmount: 0,
    currentMonthCount: 0
  };

  selectedReceiptText = '';
  selectedReceiptHtml = '';
  receiptMode: 'html' | 'text' = 'html';

  searchTerm = '';
  paymentFilter: PaymentFilter = 'ALL';
  riskFilter: RiskFilter = 'ALL';
  sortMode: 'newest' | 'oldest' | 'amount-desc' | 'amount-asc' | 'risk-desc' = 'newest';

  form: Consultation = {
    clientName: '',
    clientEmail: '',
    amount: 0,
    paid: false,
    consultationDate: '',
    paymentMethod: '',
    notes: '',
    dossierId: undefined
  };

  ngOnInit(): void {
    this.reloadAll();
  }

  get filteredConsultations(): Consultation[] {
    const q = this.searchTerm.trim().toLowerCase();

    const filtered = (this.consultations || []).filter(item => {
      const matchesSearch = !q || [
        item.clientName,
        item.clientEmail,
        item.receiptNumber,
        item.notes,
        item.createdByName,
        item.financeHint
      ].some(value => (value || '').toLowerCase().includes(q));

      const matchesPayment =
        this.paymentFilter === 'ALL' ||
        (this.paymentFilter === 'PAID' && item.paid) ||
        (this.paymentFilter === 'UNPAID' && !item.paid);

      const currentRisk = (item.riskLevel || this.computeRisk(item)) as RiskFilter;
      const matchesRisk = this.riskFilter === 'ALL' || currentRisk === this.riskFilter;

      return matchesSearch && matchesPayment && matchesRisk;
    });

    return [...filtered].sort((a, b) => this.sortItems(a, b));
  }

  reloadAll(): void {
    this.loadData();
  }

  loadData(): void {
    this.consultationService.getAll().subscribe({
      next: (res: Consultation[]) => {
        this.consultations = (res || []).map(item => this.enrichConsultation(item));
        this.summary = this.buildSummary(this.consultations);
        this.followUps = this.buildFollowUps(this.consultations);
      },
      error: (err: unknown) => {
        console.error('Erreur chargement consultations', err);
        this.consultations = [];
        this.followUps = [];
        this.summary = this.emptySummary();
      }
    });
  }

  save(): void {
    this.success = '';
    this.error = '';

    if (!this.form.clientName?.trim()) {
      this.error = 'Le nom du client est obligatoire.';
      return;
    }

    if (!this.form.consultationDate) {
      this.error = 'La date de consultation est obligatoire.';
      return;
    }

    if (Number(this.form.amount) <= 0) {
      this.error = 'Le montant doit être supérieur à 0.';
      return;
    }

    this.saving = true;

    const payload: Consultation = {
      ...this.form,
      amount: Number(this.form.amount),
      dossierId: this.normalizeNumber(this.form.dossierId)
    };

    this.consultationService.create(payload).subscribe({
      next: () => {
        this.success = 'Consultation enregistrée avec succès.';
        this.saving = false;
        this.resetForm();
        this.reloadAll();
      },
      error: (err: { error?: { message?: string } }) => {
        this.error = err?.error?.message || 'Erreur lors de l’enregistrement de la consultation.';
        this.saving = false;
      }
    });
  }

  generateReceipt(item: Consultation): void {
    if (!item.id) return;

    this.consultationService.generateReceipt(item.id).subscribe({
      next: (res: Consultation) => {
        const enriched = this.enrichConsultation(res);
        this.selectedReceiptText = enriched.receiptContent || '';
        this.selectedReceiptHtml = enriched.receiptHtml || '';
        this.receiptMode = enriched.receiptHtml ? 'html' : 'text';
      },
      error: (err: unknown) => {
        console.error(err);
        this.error = 'Impossible de générer le reçu.';
      }
    });
  }

  printReceipt(): void {
    const content = this.receiptMode === 'html' && this.selectedReceiptHtml
      ? this.selectedReceiptHtml
      : `<pre style="white-space:pre-wrap;font-family:Arial,sans-serif;padding:16px;">${this.escapeHtml(this.selectedReceiptText)}</pre>`;

    const popup = window.open('', '_blank', 'width=900,height=700');
    if (!popup) return;

    popup.document.open();
    popup.document.write(`
      <html>
        <head>
          <title>Reçu consultation</title>
        </head>
        <body style="background:#f8fafc;padding:24px;">
          ${content}
        </body>
      </html>
    `);
    popup.document.close();
    popup.focus();
    popup.print();
  }

  resetForm(): void {
    this.form = {
      clientName: '',
      clientEmail: '',
      amount: 0,
      paid: false,
      consultationDate: '',
      paymentMethod: '',
      notes: '',
      dossierId: undefined
    };
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.paymentFilter = 'ALL';
    this.riskFilter = 'ALL';
    this.sortMode = 'newest';
  }

  private emptySummary(): ConsultationFinancialSummaryLocal {
    return {
      totalCount: 0,
      paidCount: 0,
      unpaidCount: 0,
      totalAmount: 0,
      totalPaidAmount: 0,
      totalOutstandingAmount: 0,
      currentMonthAmount: 0,
      currentMonthCount: 0
    };
  }

  private enrichConsultation(item: Consultation): Consultation {
    const daysPending = item.daysPending ?? this.computeDaysPending(item);
    const riskLevel = item.riskLevel || this.computeRisk(item, daysPending);
    const financeHint = item.financeHint || this.computeFinanceHint(item, daysPending, riskLevel);
    const receiptHtml = item.receiptHtml || this.buildReceiptHtml(item, riskLevel);

    return {
      ...item,
      daysPending,
      riskLevel,
      financeHint,
      receiptHtml
    };
  }

  private buildSummary(items: Consultation[]): ConsultationFinancialSummaryLocal {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const totalAmount = items.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const paidItems = items.filter(item => item.paid);
    const unpaidItems = items.filter(item => !item.paid);

    const totalPaidAmount = paidItems.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const totalOutstandingAmount = unpaidItems.reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const monthItems = items.filter(item => {
      if (!item.consultationDate) return false;
      const d = new Date(item.consultationDate);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    const currentMonthAmount = monthItems.reduce((sum, item) => sum + Number(item.amount || 0), 0);

    return {
      totalCount: items.length,
      paidCount: paidItems.length,
      unpaidCount: unpaidItems.length,
      totalAmount,
      totalPaidAmount,
      totalOutstandingAmount,
      currentMonthAmount,
      currentMonthCount: monthItems.length
    };
  }

  private buildFollowUps(items: Consultation[]): Consultation[] {
    return items
      .filter(item => !item.paid)
      .filter(item => ['MOYEN', 'ELEVE'].includes(item.riskLevel || 'FAIBLE'))
      .sort((a, b) => this.riskValue(b.riskLevel) - this.riskValue(a.riskLevel) || (b.daysPending || 0) - (a.daysPending || 0));
  }

  private computeDaysPending(item: Consultation): number {
    const dateSource = item.createdAt || item.consultationDate;
    if (!dateSource) return 0;

    const start = new Date(dateSource);
    const now = new Date();
    const diff = now.getTime() - start.getTime();
    return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
  }

  private computeRisk(item: Consultation, daysPending?: number): string {
    if (item.paid) return 'AUCUN';

    const pending = daysPending ?? this.computeDaysPending(item);
    const amount = Number(item.amount || 0);

    if (pending >= 30 || amount >= 500) return 'ELEVE';
    if (pending >= 10 || amount >= 200) return 'MOYEN';
    return 'FAIBLE';
  }

  private computeFinanceHint(item: Consultation, daysPending?: number, riskLevel?: string): string {
    if (item.paid) {
      return 'Paiement sécurisé, aucune relance nécessaire.';
    }

    const pending = daysPending ?? this.computeDaysPending(item);
    const risk = riskLevel || this.computeRisk(item, pending);

    if (risk === 'ELEVE') {
      return 'Relance prioritaire recommandée.';
    }
    if (risk === 'MOYEN') {
      return 'Suivi conseillé dans les prochains jours.';
    }
    if (pending > 0) {
      return 'Impayé récent à surveiller.';
    }
    return 'Consultation enregistrée, attente de paiement.';
  }

  private buildReceiptHtml(item: Consultation, riskLevel: string): string {
    return `
      <div style="font-family: Arial, sans-serif; padding: 24px; color: #0f172a;">
        <h2 style="margin-bottom: 8px;">Reçu de consultation</h2>
        <p><strong>Numéro :</strong> ${item.receiptNumber || '-'}</p>
        <p><strong>Client :</strong> ${item.clientName || '-'}</p>
        <p><strong>Email :</strong> ${item.clientEmail || '-'}</p>
        <p><strong>Date consultation :</strong> ${item.consultationDate || '-'}</p>
        <p><strong>Montant :</strong> ${item.amount ?? '-'}</p>
        <p><strong>Statut paiement :</strong> ${item.paid ? 'PAYÉE' : 'NON PAYÉE'}</p>
        <p><strong>Méthode de paiement :</strong> ${item.paymentMethod || '-'}</p>
        <p><strong>Notes :</strong> ${item.notes || '-'}</p>
        <p><strong>Créé par :</strong> ${item.createdByName || '-'}</p>
        <p><strong>Niveau risque :</strong> ${riskLevel}</p>
      </div>
    `;
  }

  private normalizeNumber(value: number | null | undefined): number | undefined {
    return value === null || value === undefined || Number.isNaN(+value) || +value === 0 ? undefined : +value;
  }

  private sortItems(a: Consultation, b: Consultation): number {
    switch (this.sortMode) {
      case 'oldest':
        return this.dateValue(a.consultationDate) - this.dateValue(b.consultationDate);
      case 'amount-desc':
        return Number(b.amount || 0) - Number(a.amount || 0);
      case 'amount-asc':
        return Number(a.amount || 0) - Number(b.amount || 0);
      case 'risk-desc':
        return this.riskValue(b.riskLevel) - this.riskValue(a.riskLevel);
      default:
        return this.dateValue(b.consultationDate) - this.dateValue(a.consultationDate);
    }
  }

  private dateValue(value?: string): number {
    return value ? new Date(value).getTime() : 0;
  }

  private riskValue(risk?: string): number {
    switch (risk) {
      case 'ELEVE': return 4;
      case 'MOYEN': return 3;
      case 'FAIBLE': return 2;
      case 'AUCUN': return 1;
      default: return 0;
    }
  }

  paymentBadgeClass(paid?: boolean): string {
    return paid ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700';
  }

  riskBadgeClass(risk?: string): string {
    switch (risk) {
      case 'ELEVE':
        return 'bg-rose-100 text-rose-700';
      case 'MOYEN':
        return 'bg-amber-100 text-amber-700';
      case 'AUCUN':
        return 'bg-emerald-100 text-emerald-700';
      default:
        return 'bg-sky-100 text-sky-700';
    }
  }

  riskTextClass(risk?: string): string {
    switch (risk) {
      case 'ELEVE':
        return 'text-rose-700';
      case 'MOYEN':
        return 'text-amber-700';
      case 'AUCUN':
        return 'text-emerald-700';
      default:
        return 'text-sky-700';
    }
  }

  private escapeHtml(value: string): string {
    return (value || '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;');
  }
}