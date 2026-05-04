import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DossierService } from '../../services/dossier.service';
import { Dossier, DossierStatus } from '../../models/dossier.model';
import { CompletionState, DossierCompletionUtil } from '../../utils/dossier-completion.util';

@Component({
  selector: 'app-dossier-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="relative min-h-screen overflow-hidden bg-slate-950">
      <div class="absolute inset-0">
        <div class="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl"></div>
        <div class="absolute top-1/3 -right-20 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl"></div>
        <div class="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl"></div>
        <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.07),transparent_25%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.05),transparent_20%)]"></div>
      </div>

      <div class="relative z-10 px-4 py-6 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-6xl">

          <div class="mb-8 overflow-hidden rounded-[32px] border border-white/10 bg-white/10 shadow-2xl backdrop-blur-xl">
            <div class="grid gap-6 p-6 lg:grid-cols-[1.4fr_0.8fr] lg:p-8">
              <div>
                <div class="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-slate-200">
                  <span>⚖️</span>
                  <span>Gestion professionnelle des dossiers</span>
                </div>

                <h1 class="text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
                  {{ isEditMode ? '✏️ Modifier le dossier' : '📁 Créer un dossier' }}
                </h1>

                <p class="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                  Renseigne les informations essentielles de l’affaire dans une interface
                  moderne, claire et professionnelle.
                </p>

                <div class="mt-5 flex flex-wrap gap-3">
                  <div class="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-200">
                    ✅ Validation intelligente
                  </div>
                  <div class="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-200">
                    🚀 Saisie rapide
                  </div>
                  <div class="rounded-2xl border border-fuchsia-400/20 bg-fuchsia-400/10 px-4 py-2 text-sm font-medium text-fuchsia-200">
                    🎯 Design premium
                  </div>
                </div>
              </div>

              <div class="flex items-center">
                <div class="w-full rounded-[28px] border border-white/10 bg-slate-900/40 p-5 shadow-inner">
                  <div class="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Aperçu
                  </div>

                  <div class="space-y-3">
                    <div class="rounded-2xl bg-white/5 p-4">
                      <div class="text-xs text-slate-400">Titre</div>
                      <div class="mt-1 truncate text-sm font-semibold text-white">
                        {{ form.get('titre')?.value || 'Non renseigné' }}
                      </div>
                    </div>

                    <div class="rounded-2xl bg-white/5 p-4">
                      <div class="text-xs text-slate-400">Référence</div>
                      <div class="mt-1 truncate text-sm font-semibold text-white">
                        {{ form.get('reference')?.value || 'Non renseignée' }}
                      </div>
                    </div>

                    <div class="rounded-2xl bg-white/5 p-4">
                      <div class="text-xs text-slate-400">Statut</div>
                      <div class="mt-1 text-sm font-semibold text-cyan-300">
                        {{ getStatusLabel(form.get('status')?.value) }}
                      </div>
                    </div>

                    <div class="rounded-2xl bg-white/5 p-4">
                      <div class="mb-2 flex items-center justify-between gap-3">
                        <div class="text-xs text-slate-400">Score de complétude</div>
                        <span
                          class="inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ring-1"
                          [ngClass]="getCompletionBadgeClass()"
                        >
                          {{ completionState.label }}
                        </span>
                      </div>

                      <div class="mb-2 flex items-end justify-between gap-3">
                        <div class="text-3xl font-black text-white">
                          {{ completionState.score }}%
                        </div>
                        <div class="text-xs text-slate-400">
                          {{ completionState.missingFields.length }} élément(s) manquant(s)
                        </div>
                      </div>

                      <div class="h-3 overflow-hidden rounded-full bg-white/10">
                        <div
                          class="h-full rounded-full transition-all duration-300"
                          [class]="getCompletionBarClass()"
                          [style.width.%]="completionState.score"
                        ></div>
                      </div>

                      <div class="mt-3 text-xs text-slate-300">
                        <span *ngIf="completionState.missingFields.length === 0">
                          ✅ Dossier prêt.
                        </span>

                        <span *ngIf="completionState.missingFields.length > 0">
                          À compléter :
                          {{ completionState.missingFields.join(', ') }}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>

          <div class="overflow-hidden rounded-[32px] border border-white/10 bg-white shadow-2xl shadow-slate-950/20">
            <div class="border-b border-slate-200 bg-gradient-to-r from-indigo-50 via-white to-cyan-50 px-6 py-5 lg:px-8">
              <h2 class="text-xl font-bold text-slate-900">
                🧾 Informations du dossier
              </h2>
              <p class="mt-1 text-sm text-slate-500">
                Les champs marqués comme obligatoires doivent être renseignés.
              </p>
            </div>

            <form [formGroup]="form" (ngSubmit)="save()" class="p-6 lg:p-8">
              <div class="grid grid-cols-1 gap-6 md:grid-cols-2">

                <div class="md:col-span-2">
                  <label class="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">
                    <span>🏷️</span>
                    <span>Titre</span>
                  </label>
                  <input
                    type="text"
                    formControlName="titre"
                    placeholder="Ex: Litige commercial - Société X contre Société Y"
                    class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-800 outline-none transition duration-200 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                  />
                  <p *ngIf="isInvalid('titre')" class="mt-2 text-sm font-medium text-rose-600">
                    ⚠️ Le titre est obligatoire.
                  </p>
                </div>

                <div>
                  <label class="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">
                    <span>🔖</span>
                    <span>Référence</span>
                  </label>
                  <input
                    type="text"
                    formControlName="reference"
                    placeholder="Ex: DOS-2026-001"
                    class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-800 outline-none transition duration-200 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                  />
                  <p *ngIf="isInvalid('reference')" class="mt-2 text-sm font-medium text-rose-600">
                    ⚠️ La référence est obligatoire.
                  </p>
                </div>

                <div>
                  <label class="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">
                    <span>📌</span>
                    <span>Statut</span>
                  </label>
                  <select
                    formControlName="status"
                    class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-800 outline-none transition duration-200 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                  >
                    <option value="" disabled>-- Sélectionner un statut --</option>
                    <option *ngFor="let status of statusOptions" [value]="status.value">
                      {{ status.emoji }} {{ status.label }}
                    </option>
                  </select>
                  <p *ngIf="isInvalid('status')" class="mt-2 text-sm font-medium text-rose-600">
                    ⚠️ Le statut est obligatoire.
                  </p>
                </div>

                <div class="md:col-span-2">
                  <label class="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">
                    <span>📝</span>
                    <span>Description</span>
                  </label>
                  <textarea
                    formControlName="description"
                    rows="6"
                    placeholder="Décris le contexte, les faits, les enjeux et les informations importantes..."
                    class="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-800 outline-none transition duration-200 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                  ></textarea>
                  <div class="mt-2 flex items-center justify-between">
                    <p *ngIf="isInvalid('description')" class="text-sm font-medium text-rose-600">
                      ⚠️ La description est obligatoire.
                    </p>
                    <p class="ml-auto text-xs text-slate-400">
                      {{ form.get('description')?.value?.length || 0 }} caractères
                    </p>
                  </div>
                </div>

                <div>
                  <label class="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">
                    <span>👤</span>
                    <span>Demandeur</span>
                  </label>
                  <input
                    type="text"
                    formControlName="demandeur"
                    placeholder="Nom du demandeur"
                    class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-800 outline-none transition duration-200 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                  />
                  <p *ngIf="isInvalid('demandeur')" class="mt-2 text-sm font-medium text-rose-600">
                    ⚠️ Le demandeur est obligatoire.
                  </p>
                </div>

                <div>
                  <label class="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">
                    <span>🛡️</span>
                    <span>Défendeur</span>
                  </label>
                  <input
                    type="text"
                    formControlName="defendeur"
                    placeholder="Nom du défendeur"
                    class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-800 outline-none transition duration-200 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                  />
                  <p *ngIf="isInvalid('defendeur')" class="mt-2 text-sm font-medium text-rose-600">
                    ⚠️ Le défendeur est obligatoire.
                  </p>
                </div>

                <div class="md:col-span-2">
                  <label class="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">
                    <span>🏛️</span>
                    <span>Juridiction</span>
                  </label>
                  <input
                    type="text"
                    formControlName="juridiction"
                    placeholder="Ex: Tribunal de première instance de Sfax"
                    class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-800 outline-none transition duration-200 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                  />
                  <p *ngIf="isInvalid('juridiction')" class="mt-2 text-sm font-medium text-rose-600">
                    ⚠️ La juridiction est obligatoire.
                  </p>
                </div>

              </div>

              <div class="mt-8 flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end">
                <a
                  routerLink="/dossiers"
                  class="inline-flex items-center justify-center rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
                >
                  ❌ Annuler
                </a>

                <button
                  type="submit"
                  [disabled]="loading"
                  class="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 px-6 py-3 text-sm font-bold text-white shadow-xl shadow-indigo-200 transition duration-200 hover:-translate-y-0.5 hover:shadow-2xl disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>{{ loading ? '⏳' : (isEditMode ? '💾' : '✨') }}</span>
                  <span>
                    {{ loading ? 'Enregistrement...' : (isEditMode ? 'Mettre à jour le dossier' : 'Créer le dossier') }}
                  </span>
                </button>
              </div>
            </form>
          </div>

        </div>
      </div>
    </div>
  `
})
export class DossierFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dossierService = inject(DossierService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  dossierId?: number;
  isEditMode = false;
  loading = false;

  statusOptions: { value: DossierStatus; label: string; emoji: string }[] = [
    { value: 'EN_COURS', label: 'En cours', emoji: '🟢' },
    { value: 'EN_ATTENTE', label: 'En attente', emoji: '🟠' },
    { value: 'ARCHIVE', label: 'Archivé', emoji: '📦' }
  ];

  form = this.fb.group({
    titre: ['', [Validators.required, Validators.minLength(3)]],
    reference: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required, Validators.minLength(10)]],
    demandeur: ['', [Validators.required, Validators.minLength(2)]],
    defendeur: ['', [Validators.required, Validators.minLength(2)]],
    juridiction: ['', [Validators.required, Validators.minLength(3)]],
    status: ['', [Validators.required, this.statusValidator.bind(this)]]
  });

  get completionState(): CompletionState {
    const raw = this.form.getRawValue();

    return DossierCompletionUtil.computeFromPartial({
      titre: raw.titre,
      reference: raw.reference,
      description: raw.description,
      demandeur: raw.demandeur,
      defendeur: raw.defendeur,
      juridiction: raw.juridiction,
      status: raw.status,
      hasDocument: false
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.isEditMode = true;
      this.dossierId = Number(id);
      this.loadDossier(this.dossierId);
    }
  }

  statusValidator(control: AbstractControl): ValidationErrors | null {
    const allowedStatuses = this.statusOptions.map(s => s.value);
    return allowedStatuses.includes(control.value as DossierStatus) ? null : { invalidStatus: true };
  }

  loadDossier(id: number): void {
    this.loading = true;

    this.dossierService.getById(id).subscribe({
      next: (dossier: Dossier) => {
        this.form.patchValue({
          titre: dossier.titre,
          reference: dossier.reference,
          description: dossier.description,
          demandeur: dossier.demandeur,
          defendeur: dossier.defendeur,
          juridiction: dossier.juridiction,
          status: dossier.status
        });
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        alert('Erreur lors du chargement du dossier.');
      }
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    const payload = this.form.getRawValue() as unknown as Dossier;

    if (this.isEditMode && this.dossierId) {
      this.dossierService.update(this.dossierId, payload).subscribe({
        next: (dossier: Dossier) => {
          this.loading = false;
          this.router.navigate(['/dossiers', dossier.id]);
        },
        error: () => {
          this.loading = false;
          alert('Erreur lors de la modification du dossier.');
        }
      });
      return;
    }

    this.dossierService.create(payload).subscribe({
      next: (dossier: Dossier) => {
        this.loading = false;
        this.router.navigate(['/dossiers', dossier.id]);
      },
      error: () => {
        this.loading = false;
        alert('Erreur lors de la création du dossier.');
      }
    });
  }

  isInvalid(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  getStatusLabel(status: string | null | undefined): string {
    const found = this.statusOptions.find(s => s.value === status);
    return found ? `${found.emoji} ${found.label}` : 'Non défini';
  }

  getCompletionBarClass(): string {
    return DossierCompletionUtil.barClass(this.completionState.color);
  }

  getCompletionBadgeClass(): string {
    return DossierCompletionUtil.badgeClass(this.completionState.color);
  }
}