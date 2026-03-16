import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';

import { LayoutComponent } from '../../components/layout.component';
import { environment } from '../../../environments/environment';

type RoleType = 'ADMIN' | 'AVOCAT' | 'ASSISTANTE_BUREAU' | 'ASSISTANTE_TRIBUNAL';
type SexeType = 'HOMME' | 'FEMME' | 'AUTRE' | '' | null;

type UserDto = {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  roles: RoleType[];
  active: boolean;
  banned: boolean;

  photoUrl?: string | null;
  tel?: string | null;
  cin?: string | null;
  sexe?: SexeType | string | null;
  ville?: string | null;
  specialite?: string | null;
};

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, LayoutComponent],
  selector: 'app-admin-user-edit',
  template: `
  <app-layout>
    <div class="max-w-5xl mx-auto space-y-4">

      <!-- Title -->
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
          <i class="bi bi-pencil-square text-lg"></i>
        </div>
        <div>
          <h1 class="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">Modifier utilisateur</h1>
        </div>
      </div>

      <!-- Alerts -->
      <div *ngIf="error" class="rounded-2xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">
        <i class="bi bi-exclamation-triangle-fill mr-2"></i>{{ error }}
      </div>

      <div *ngIf="success" class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-700 px-4 py-3 text-sm">
        <i class="bi bi-check-circle-fill mr-2"></i>Modifications enregistrées
      </div>

      <form *ngIf="model as m" #f="ngForm" (ngSubmit)="save(f)"
            class="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 md:p-8 space-y-6">

        <!-- Photo -->
        <div class="rounded-2xl border border-slate-100 bg-slate-50/40 p-4">
          <div class="flex items-center gap-3 mb-3">
            <span class="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <i class="bi bi-image-fill"></i>
            </span>
            <div class="font-extrabold text-slate-900">Photo</div>
          </div>

          <div class="flex flex-col sm:flex-row sm:items-center gap-4">
            <div class="w-16 h-16 rounded-full border border-slate-200 bg-white overflow-hidden flex items-center justify-center">
              <img *ngIf="photoPreview || hasPhoto(m)"
                   [src]="photoPreview || resolvePhoto(m.photoUrl)"
                   class="w-full h-full object-cover" alt="avatar">
              <i *ngIf="!(photoPreview || hasPhoto(m))" class="bi bi-person-fill text-slate-400 text-2xl"></i>
            </div>

            <input type="file" accept="image/*" (change)="onPhotoChange($event)"
              class="block w-full text-sm text-slate-600
                     file:mr-3 file:py-2.5 file:px-4 file:rounded-xl file:border-0
                     file:bg-blue-600 file:text-white hover:file:bg-blue-700" />
          </div>
        </div>

        <!-- Nom / Prénom -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <i class="bi bi-person-badge-fill text-blue-600"></i> Nom
            </label>
            <input [(ngModel)]="m.nom" name="nom" required minlength="2"
              class="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none
                     focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition"/>
          </div>

          <div>
            <label class="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <i class="bi bi-person-fill text-indigo-600"></i> Prénom
            </label>
            <input [(ngModel)]="m.prenom" name="prenom" required minlength="2"
              class="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none
                     focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition"/>
          </div>
        </div>

        <!-- Email (read only) -->
        <div>
          <label class="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <i class="bi bi-envelope-fill text-emerald-600"></i> Email
          </label>
          <input [value]="m.email" disabled
            class="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600"/>
        </div>

        <!-- ✅ Spécialité (select) / Ville -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <i class="bi bi-journal-text text-amber-600"></i> Spécialité
            </label>

            <select [(ngModel)]="m.specialite" name="specialite"
              class="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none
                     focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition">
              <option value="">Sélectionnez une spécialité</option>
              <option value="droit-civil">Droit Civil</option>
              <option value="droit-penal">Droit Pénal</option>
              <option value="droit-commercial">Droit Commercial</option>
              <option value="droit-fiscal">Droit Fiscal</option>
              <option value="droit-travail">Droit du Travail</option>
              <option value="droit-immobilier">Droit Immobilier</option>
              <option value="droit-famille">Droit de la Famille</option>
              <option value="droit-administratif">Droit Administratif</option>
              <option value="autre">Autre</option>
            </select>
          </div>

          <div>
            <label class="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <i class="bi bi-geo-alt-fill text-sky-600"></i> Ville
            </label>
            <input [(ngModel)]="m.ville" name="ville"
              class="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none
                     focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition"/>
          </div>
        </div>

        <!-- Sexe / Téléphone -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <i class="bi bi-gender-ambiguous text-pink-600"></i> Sexe
            </label>
            <select [(ngModel)]="m.sexe" name="sexe"
              class="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none
                     focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition">
              <option value="">—</option>
              <option value="HOMME">HOMME</option>
              <option value="FEMME">FEMME</option>
              <option value="AUTRE">AUTRE</option>
            </select>
          </div>

          <div>
            <label class="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <i class="bi bi-telephone-fill text-violet-600"></i> Téléphone
            </label>
            <input [(ngModel)]="m.tel" name="tel"
              class="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none
                     focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition"/>
          </div>
        </div>

        <!-- CIN -->
        <div>
          <label class="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <i class="bi bi-credit-card-2-front-fill text-slate-700"></i> CIN
          </label>
          <input [(ngModel)]="m.cin" name="cin" pattern="^\\d{8}$" #cinCtrl="ngModel"
            class="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none
                   focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition"/>
          <p *ngIf="(f.submitted || cinCtrl.touched) && cinCtrl.invalid" class="text-xs text-red-600 mt-2">
            CIN invalide (8 chiffres).
          </p>
        </div>

        <!-- Rôles -->
        <div class="rounded-2xl border border-slate-100 bg-slate-50/40 p-4">
          <div class="flex items-center gap-3 mb-3">
            <span class="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
              <i class="bi bi-shield-lock-fill"></i>
            </span>
            <div class="font-extrabold text-slate-900">Rôles</div>
          </div>

          <div class="flex flex-wrap gap-2">
            <label *ngFor="let r of ALL_ROLES"
              class="inline-flex items-center gap-2 px-3 py-2 rounded-xl border bg-white text-sm font-semibold">
              <input type="checkbox" class="accent-blue-600" [checked]="hasRole(r)" (change)="toggleRole(r, $event)">
              <span class="inline-flex items-center gap-2">
                <i class="bi" [ngClass]="roleIcon(r)"></i>
                {{ r }}
              </span>
            </label>
          </div>
        </div>

        <!-- Active / Banned -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label class="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
            <span class="font-bold text-slate-900 flex items-center gap-2">
              <i class="bi bi-person-check-fill text-emerald-600"></i> Compte actif
            </span>
            <input type="checkbox" class="accent-emerald-600" [(ngModel)]="m.active" name="active">
          </label>

          <label class="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
            <span class="font-bold text-slate-900 flex items-center gap-2">
              <i class="bi bi-lock-fill text-rose-600"></i> Banni
            </span>
            <input type="checkbox" class="accent-rose-600" [(ngModel)]="m.banned" name="banned">
          </label>
        </div>

        <!-- Actions bottom -->
        <div class="pt-2 flex flex-col sm:flex-row gap-2 sm:justify-between">
          <button type="button" (click)="goBack()"
            class="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold hover:bg-slate-50">
            <i class="bi bi-arrow-left mr-2"></i>Retour
          </button>

          <button type="submit" [disabled]="isLoading"
            class="rounded-xl bg-blue-600 text-white px-5 py-3 text-sm font-extrabold hover:bg-blue-700 disabled:opacity-50">
            <i class="bi" [ngClass]="isLoading ? 'bi-hourglass-split' : 'bi-save2-fill'"></i>
            <span class="ml-2">{{ isLoading ? 'Enregistrement...' : 'Enregistrer' }}</span>
          </button>
        </div>

      </form>

    </div>
  </app-layout>
  `
})
export class AdminUserEditComponent implements OnInit {
  readonly ALL_ROLES: RoleType[] = ['ADMIN', 'AVOCAT', 'ASSISTANTE_BUREAU', 'ASSISTANTE_TRIBUNAL'];

  id!: number;
  model: UserDto | null = null;

  isLoading = false;
  error = '';
  success = false;

  photoFile: File | null = null;
  photoPreview: string | null = null;

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.reload();
  }

  goBack() {
    this.router.navigateByUrl('/admin/users');
  }

  reload() {
    this.error = '';
    this.success = false;
    this.photoFile = null;
    this.photoPreview = null;

    this.http.get<UserDto>(`${environment.apiUrl}/admin/users/${this.id}`).subscribe({
      next: (u) => {
        this.model = {
          ...u,
          roles: Array.isArray((u as any).roles) ? (u as any).roles : [],
          nom: (u as any).nom ?? '',
          prenom: (u as any).prenom ?? '',
          email: (u as any).email ?? '',
          active: (u as any).active !== false,
          banned: !!(u as any).banned,
          photoUrl: (u as any).photoUrl ?? null,
          tel: (u as any).tel ?? null,
          cin: (u as any).cin ?? null,
          sexe: (u as any).sexe ?? '',
          ville: (u as any).ville ?? null,
          specialite: (u as any).specialite ?? ''
        };
      },
      error: (e) => (this.error = e?.error?.message || e?.error || 'Erreur chargement')
    });
  }

  onPhotoChange(ev: Event) {
    const input = ev.target as HTMLInputElement | null;
    const file = input?.files?.[0] ?? null;

    this.photoFile = null;
    this.photoPreview = null;

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.error = 'Veuillez choisir une image';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.error = 'Image trop grande (max 5MB)';
      return;
    }

    this.photoFile = file;
    this.photoPreview = URL.createObjectURL(file);
  }

  hasPhoto(u: UserDto) {
    return !!(u.photoUrl || '').trim();
  }

  resolvePhoto(photoUrl?: string | null): string {
    const v = (photoUrl ?? '').trim();
    if (!v) return '';
    if (v.startsWith('/uploads/')) return environment.apiUrl.replace('/api', '') + v;
    return v;
  }

  hasRole(r: RoleType) {
    return (this.model?.roles || []).includes(r);
  }

  toggleRole(r: RoleType, ev: Event) {
    if (!this.model) return;

    const checked = !!(ev.target as HTMLInputElement)?.checked;
    const set = new Set(this.model.roles || []);

    if (checked) set.add(r);
    else set.delete(r);

    if (set.size === 0) set.add('AVOCAT');
    this.model.roles = Array.from(set);
  }

  roleIcon(role: RoleType) {
    switch (role) {
      case 'ADMIN': return 'bi-shield-fill';
      case 'AVOCAT': return 'bi-briefcase-fill';
      case 'ASSISTANTE_BUREAU': return 'bi-headset';
      case 'ASSISTANTE_TRIBUNAL': return 'bi-building';
      default: return 'bi-person-badge-fill';
    }
  }

  async save(f: NgForm) {
    this.error = '';
    this.success = false;

    if (!this.model) return;

    if (f.invalid) {
      Object.values(f.controls).forEach(c => c.markAsTouched());
      this.error = 'Veuillez remplir les champs obligatoires';
      return;
    }

    if (this.model.cin && !/^\d{8}$/.test(String(this.model.cin))) {
      this.error = 'CIN invalide (8 chiffres)';
      return;
    }

    this.isLoading = true;

    try {
      if (this.photoFile) {
        const fd = new FormData();
        fd.append('photo', this.photoFile);

        const dto: any = await this.http
          .post(`${environment.apiUrl}/admin/users/${this.id}/photo`, fd)
          .toPromise();

        if (dto?.photoUrl) this.model.photoUrl = dto.photoUrl;
      }

      const payload = {
        nom: this.model.nom?.trim(),
        prenom: this.model.prenom?.trim(),
        roles: this.model.roles || [],
        active: !!this.model.active,
        banned: !!this.model.banned,
        tel: this.blankToNull(this.model.tel),
        cin: this.blankToNull(this.model.cin),
        sexe: this.blankToNull(this.model.sexe),
        ville: this.blankToNull(this.model.ville),
        specialite: this.blankToNull(this.model.specialite),
        photoUrl: this.model.photoUrl ?? null
      };

      await this.http.put(`${environment.apiUrl}/admin/users/${this.id}`, payload).toPromise();

      this.success = true;
      this.isLoading = false;

    } catch (e: any) {
      this.error = e?.error?.message || e?.error || 'Erreur enregistrement';
      this.isLoading = false;
    }
  }

  private blankToNull(v: any) {
    if (v === null || v === undefined) return null;
    const s = String(v).trim();
    return s.length ? s : null;
  }
}