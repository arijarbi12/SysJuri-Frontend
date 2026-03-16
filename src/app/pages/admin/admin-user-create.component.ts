import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { LayoutComponent } from '../../components/layout.component';
import { environment } from '../../../environments/environment';

type RoleType = 'ADMIN' | 'AVOCAT' | 'ASSISTANTE_BUREAU' | 'ASSISTANTE_TRIBUNAL';

@Component({
  standalone: true,
  selector: 'app-admin-user-create',
  imports: [CommonModule, ReactiveFormsModule, LayoutComponent],
  template: `
  <app-layout>
    <div class="max-w-5xl mx-auto">

      <!-- Title (compact) -->
      <div class="mb-4">
        <h1 class="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
          Ajouter utilisateur
        </h1>
        <p class="text-xs text-slate-500 mt-1">
          Créez un utilisateur avec un rôle et une photo.
        </p>
      </div>

      <!-- Card -->
      <div class="bg-white border border-slate-200 rounded-3xl shadow-[0_10px_30px_rgba(15,23,42,0.08)] overflow-hidden">

        <!-- Header (smaller height) -->
        <div class="px-5 py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white">
          <div class="flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-9 h-9 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                <i class="bi bi-person-plus-fill text-lg"></i>
              </div>
              <div class="min-w-0">
                <div class="font-extrabold text-base leading-tight truncate">Nouveau compte</div>
                <div class="text-white/80 text-xs truncate">Remplissez puis cliquez sur Créer</div>
              </div>
            </div>

            <!-- purely decorative pills (optional) -->
            <div class="hidden md:flex items-center gap-2 text-[11px] font-semibold">
              <span class="px-2.5 py-1 rounded-full bg-white/15 border border-white/20">
                <i class="bi bi-shield-check me-1"></i> Sécurisé
              </span>
              <span class="px-2.5 py-1 rounded-full bg-white/15 border border-white/20">
                <i class="bi bi-cloud-arrow-up me-1"></i> Upload
              </span>
            </div>
          </div>
        </div>

        <form class="p-5 md:p-6" [formGroup]="form" (ngSubmit)="create()">

          <!-- Upload row (compact) -->
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div class="flex items-center gap-3">
              <!-- smaller avatar -->
              <div class="relative shrink-0">
                <div class="w-14 h-14 rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center">
                  <img *ngIf="previewUrl; else empty"
                       [src]="previewUrl"
                       class="w-full h-full object-cover" />
                  <ng-template #empty>
                    <i class="bi bi-person-fill text-3xl text-slate-300"></i>
                  </ng-template>
                </div>
                <div class="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow">
                  <i class="bi bi-camera-fill text-sm"></i>
                </div>
              </div>

              <div>
                <div class="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                  <i class="bi bi-image-fill text-blue-600"></i>
                  Photo de profil
                </div>
                <div class="text-[11px] text-slate-500">Optionnelle</div>

                <div *ngIf="submitted && photoInvalid" class="mt-1 text-[11px] text-red-600 flex items-center gap-2">
                  <i class="bi bi-exclamation-triangle-fill text-red-500"></i>
                  <span>Image invalide (image uniquement, max 5MB).</span>
                </div>
              </div>
            </div>

            <div class="flex flex-wrap gap-2">
              <label
                class="inline-flex items-center gap-2 px-4 py-2 rounded-2xl
                       bg-slate-900 hover:bg-black text-white cursor-pointer
                       shadow-sm transition text-sm font-extrabold">
                <i class="bi bi-upload text-base text-sky-300"></i>
                <span>Choisir</span>
                <input type="file" class="hidden" accept="image/*" (change)="onFile($event)" />
              </label>

              <button type="button"
                (click)="removePhoto()"
                [disabled]="!file"
                class="inline-flex items-center gap-2 px-4 py-2 rounded-2xl border
                       bg-white hover:bg-slate-50 text-slate-700 font-extrabold
                       shadow-sm transition text-sm disabled:opacity-50 disabled:cursor-not-allowed">
                <i class="bi bi-trash3-fill text-rose-500"></i>
                Supprimer
              </button>
            </div>
          </div>

          <div class="my-5 border-t border-slate-200"></div>

          <!-- Fields (more compact padding + text) -->
          <div class="grid md:grid-cols-2 gap-4">

            <!-- Nom -->
            <div>
              <label class="text-xs font-extrabold text-slate-800">Nom</label>
              <div class="mt-1.5 relative">
                <input
                  formControlName="nom"
                  placeholder="Nom complet"
                  class="w-full rounded-2xl border border-slate-200 px-3 py-2.5 pr-11 text-sm outline-none
                         focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition"
                  [class.border-red-400]="showErr('nom')"
                />
                <span class="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center">
                  <i class="bi bi-person-fill text-blue-600 text-sm"></i>
                </span>
              </div>
              <p *ngIf="showErr('nom')" class="mt-1.5 text-[11px] text-red-600 flex items-center gap-2">
                <i class="bi bi-x-circle-fill text-red-500"></i>
                Le nom est obligatoire (min 2).
              </p>
            </div>

            <!-- Email -->
            <div>
              <label class="text-xs font-extrabold text-slate-800">Email</label>
              <div class="mt-1.5 relative">
                <input
                  formControlName="email"
                  placeholder="ex: user@mail.com"
                  class="w-full rounded-2xl border border-slate-200 px-3 py-2.5 pr-11 text-sm outline-none
                         focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 transition"
                  [class.border-red-400]="showErr('email')"
                />
                <span class="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center">
                  <i class="bi bi-envelope-at-fill text-indigo-600 text-sm"></i>
                </span>
              </div>
              <p *ngIf="showErr('email')" class="mt-1.5 text-[11px] text-red-600 flex items-center gap-2">
                <i class="bi bi-x-circle-fill text-red-500"></i>
                Email obligatoire et valide.
              </p>
            </div>

            <!-- Password -->
            <div>
              <label class="text-xs font-extrabold text-slate-800">Mot de passe</label>
              <div class="mt-1.5 relative">
                <input
                  type="password"
                  formControlName="password"
                  placeholder="min 6 caractères"
                  class="w-full rounded-2xl border border-slate-200 px-3 py-2.5 pr-11 text-sm outline-none
                         focus:ring-4 focus:ring-violet-100 focus:border-violet-500 transition"
                  [class.border-red-400]="showErr('password')"
                />
                <span class="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl bg-violet-50 flex items-center justify-center">
                  <i class="bi bi-shield-lock-fill text-violet-600 text-sm"></i>
                </span>
              </div>
              <p *ngIf="showErr('password')" class="mt-1.5 text-[11px] text-red-600 flex items-center gap-2">
                <i class="bi bi-x-circle-fill text-red-500"></i>
                Mot de passe obligatoire (min 6).
              </p>
            </div>

            <!-- Role -->
            <div>
              <label class="text-xs font-extrabold text-slate-800">Rôle</label>
              <div class="mt-1.5 relative">
                <select
                  formControlName="role"
                  class="w-full rounded-2xl border border-slate-200 px-3 py-2.5 pr-11 text-sm outline-none bg-white
                         focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition"
                  [class.border-red-400]="showErr('role')"
                >
                  <option value="">-- Choisir un rôle --</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="AVOCAT">AVOCAT</option>
                  <option value="ASSISTANTE_BUREAU">ASSISTANTE_BUREAU</option>
                  <option value="ASSISTANTE_TRIBUNAL">ASSISTANTE_TRIBUNAL</option>
                </select>

                <span class="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <i class="bi bi-diagram-3-fill text-emerald-600 text-sm"></i>
                </span>
              </div>
              <p *ngIf="showErr('role')" class="mt-1.5 text-[11px] text-red-600 flex items-center gap-2">
                <i class="bi bi-x-circle-fill text-red-500"></i>
                Le rôle est obligatoire.
              </p>
            </div>
          </div>

          <!-- Alerts (compact) -->
          <div *ngIf="error" class="mt-4 rounded-2xl border border-red-200 bg-red-50 p-3 text-red-700 flex items-start gap-3">
            <i class="bi bi-exclamation-octagon-fill text-red-500 text-lg mt-0.5"></i>
            <div>
              <div class="font-extrabold text-sm">Erreur</div>
              <div class="text-xs">{{ error }}</div>
            </div>
          </div>

          <div *ngIf="ok" class="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-800 flex items-start gap-3">
            <i class="bi bi-check-circle-fill text-emerald-600 text-lg mt-0.5"></i>
            <div>
              <div class="font-extrabold text-sm">Succès</div>
              <div class="text-xs">Utilisateur créé avec succès.</div>
            </div>
          </div>

          <!-- Actions (only one Annuler) -->
          <div class="mt-5 flex flex-col sm:flex-row gap-2">
            <button type="submit"
              class="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-2xl
                     bg-blue-600 hover:bg-blue-700 text-white font-extrabold shadow-sm transition text-sm">
              <i class="bi bi-plus-circle-fill text-white"></i>
              Créer
            </button>

            <button type="button" (click)="cancel()"
              class="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-2xl border
                     bg-white hover:bg-slate-50 text-slate-800 font-extrabold shadow-sm transition text-sm">
              <i class="bi bi-x-circle-fill text-rose-600"></i>
              Annuler
            </button>
          </div>

        </form>
      </div>
    </div>
  </app-layout>
  `
})
export class AdminUserCreateComponent {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private router = inject(Router);

  submitted = false;
  error = '';
  ok = false;

  file: File | null = null;
  previewUrl: string | null = null;

  // ✅ no TS2729 (fb already initialized)
  form = this.fb.group({
    nom: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['', [Validators.required]]
  });

  showErr(name: 'nom' | 'email' | 'password' | 'role') {
    const c = this.form.get(name);
    return this.submitted && !!c && c.invalid;
  }

  // photo validation (only if photo chosen)
  get photoInvalid(): boolean {
    if (!this.file) return false;
    const okType = this.file.type.startsWith('image/');
    const okSize = this.file.size <= 5 * 1024 * 1024; // 5MB
    return !(okType && okSize);
  }

  onFile(ev: Event) {
    const input = ev.target as HTMLInputElement;
    const f = input.files?.[0] || null;

    this.file = null;
    this.previewUrl = null;

    if (!f) return;

    this.file = f;

    if (!this.photoInvalid) {
      const reader = new FileReader();
      reader.onload = () => (this.previewUrl = String(reader.result));
      reader.readAsDataURL(f);
    }
  }

  removePhoto() {
    this.file = null;
    this.previewUrl = null;
  }

  cancel() {
    this.router.navigateByUrl('/admin/users');
  }

  create() {
    this.submitted = true;
    this.error = '';
    this.ok = false;

    // show validation only after click
    if (this.form.invalid || this.photoInvalid) {
      this.form.markAllAsTouched();
      return;
    }

    const fd = new FormData();
    fd.append('nom', this.form.value.nom!.trim());
    fd.append('email', this.form.value.email!.trim().toLowerCase());
    fd.append('password', this.form.value.password!);
    fd.append('role', this.form.value.role! as RoleType);
    if (this.file) fd.append('photo', this.file);

    this.http.post(`${environment.apiUrl}/admin/users`, fd).subscribe({
      next: () => {
        this.ok = true;
        setTimeout(() => this.router.navigateByUrl('/admin/users'), 400);
      },
      error: (e) => {
        this.error = e?.error?.message || e?.error || 'Erreur création';
      }
    });
  }
}
