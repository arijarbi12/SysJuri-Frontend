import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LayoutComponent } from '../../components/layout.component';
import { environment } from '../../../environments/environment';

type RoleType = 'ADMIN' | 'AVOCAT' | 'ASSISTANTE_BUREAU' | 'ASSISTANTE_TRIBUNAL';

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
  sexe?: string | null;
  ville?: string | null;
  specialite?: string | null;
};

@Component({
  standalone: true,
  imports: [CommonModule, LayoutComponent, RouterLink],
  selector: 'app-admin-user-details',
  template: `
  <app-layout>
    <div class="max-w-5xl mx-auto space-y-4 pb-24">

      <!-- Header (badge consultation supprimé en haut) -->
      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2">
          <span class="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100">
            <i class="bi bi-person-vcard text-indigo-700 text-lg"></i>
          </span>
          <h1 class="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
            Détails utilisateur
          </h1>
        </div>
        <p class="text-sm text-slate-500">
          Informations du compte et du profil
        </p>
      </div>

      <!-- Error -->
      <div *ngIf="error"
           class="rounded-2xl border border-rose-200 bg-rose-50 text-rose-700 px-4 py-3 text-sm">
        <i class="bi bi-exclamation-triangle-fill mr-2"></i>{{ error }}
      </div>

      <!-- Main -->
      <div *ngIf="u" class="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">

        <!-- Top profile strip -->
        <div class="p-6 flex flex-col md:flex-row md:items-center gap-5">
          <div class="relative">
            <div class="w-24 h-24 rounded-3xl border bg-slate-50 overflow-hidden flex items-center justify-center">
              <img *ngIf="hasPhoto(u)" [src]="resolvePhoto(u.photoUrl)" class="w-full h-full object-cover" alt="avatar">
              <i *ngIf="!hasPhoto(u)" class="bi bi-person-fill text-slate-300 text-5xl"></i>
            </div>

            <span class="absolute -bottom-2 -right-2 inline-flex items-center justify-center w-10 h-10 rounded-2xl border shadow-sm"
                  [ngClass]="u.active ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'">
              <i class="bi"
                 [ngClass]="u.active ? 'bi-check-circle-fill text-emerald-600' : 'bi-x-circle-fill text-rose-600'"></i>
            </span>
          </div>

          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-xl md:text-2xl font-extrabold text-slate-900 truncate">
                {{ u.nom }} {{ u.prenom }}
              </h2>

              <span class="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold border"
                    [ngClass]="u.active ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                       : 'bg-rose-50 border-rose-200 text-rose-700'">
                <i class="bi" [ngClass]="u.active ? 'bi-person-check-fill' : 'bi-person-x-fill'"></i>
                {{ u.active ? 'Actif' : 'Inactif' }}
              </span>

              <span class="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold border"
                    [ngClass]="u.banned ? 'bg-rose-50 border-rose-200 text-rose-700'
                                       : 'bg-sky-50 border-sky-200 text-sky-700'">
                <i class="bi" [ngClass]="u.banned ? 'bi-lock-fill' : 'bi-unlock-fill'"></i>
                {{ u.banned ? 'Banni' : 'Non banni' }}
              </span>
            </div>

            <div class="mt-2 flex items-center gap-2 text-sm text-slate-600">
              <span class="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100">
                <i class="bi bi-envelope-fill text-indigo-700"></i>
              </span>
              <span class="truncate font-semibold">{{ u.email }}</span>
            </div>

            <div class="mt-3 flex flex-wrap gap-2">
              <span *ngFor="let r of (u.roles || [])"
                    class="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold border"
                    [ngClass]="roleBadgeClass(r)">
                <i class="bi" [ngClass]="roleIcon(r)"></i>
                {{ r }}
              </span>
            </div>
          </div>
        </div>

        <!-- Info grid -->
        <div class="border-t bg-slate-50/60 p-6">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

            <div class="rounded-2xl border bg-white p-4">
              <div class="text-xs text-slate-500 flex items-center gap-2">
                <span class="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-pink-50 border border-pink-100">
                  <i class="bi bi-gender-ambiguous text-pink-600"></i>
                </span>
                Sexe
              </div>
              <div class="mt-2 font-extrabold text-slate-900">{{ u.sexe || '—' }}</div>
            </div>

            <div class="rounded-2xl border bg-white p-4">
              <div class="text-xs text-slate-500 flex items-center gap-2">
                <span class="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-sky-50 border border-sky-100">
                  <i class="bi bi-geo-alt-fill text-sky-600"></i>
                </span>
                Ville
              </div>
              <div class="mt-2 font-extrabold text-slate-900">{{ u.ville || '—' }}</div>
            </div>

            <div class="rounded-2xl border bg-white p-4">
              <div class="text-xs text-slate-500 flex items-center gap-2">
                <span class="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-100">
                  <i class="bi bi-telephone-fill text-emerald-600"></i>
                </span>
                Téléphone
              </div>
              <div class="mt-2 font-extrabold text-slate-900">{{ u.tel || '—' }}</div>
            </div>

            <div class="rounded-2xl border bg-white p-4">
              <div class="text-xs text-slate-500 flex items-center gap-2">
                <span class="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-slate-50 border border-slate-200">
                  <i class="bi bi-credit-card-2-front-fill text-slate-700"></i>
                </span>
                CIN
              </div>
              <div class="mt-2 font-extrabold text-slate-900">{{ u.cin || '—' }}</div>
            </div>

            <div class="rounded-2xl border bg-white p-4 md:col-span-2 lg:col-span-2">
              <div class="text-xs text-slate-500 flex items-center gap-2">
                <span class="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-amber-50 border border-amber-100">
                  <i class="bi bi-award-fill text-amber-600"></i>
                </span>
                Spécialité
              </div>
              <div class="mt-2 font-extrabold text-slate-900">{{ u.specialite || '—' }}</div>
            </div>

          </div>
        </div>

      </div>

      <!-- Bottom sticky actions (Consultation en bas + Retour) -->
      <div class="fixed bottom-0 z-40 right-0 left-0 md:left-64">
        <div class="max-w-5xl mx-auto px-4 pb-4">
          <div class="rounded-2xl border bg-white/95 backdrop-blur shadow-sm px-4 py-3 flex items-center justify-between">

            <!-- Bouton retour -->
            <a routerLink="/admin/users"
               class="inline-flex items-center gap-2 rounded-2xl bg-slate-900 text-white px-4 py-2 text-sm font-bold hover:bg-black transition">
              <i class="bi bi-arrow-left"></i>
              Retour
            </a>

          </div>
        </div>
      </div>

    </div>
  </app-layout>
  `
})
export class AdminUserDetailsComponent implements OnInit {
  id!: number;
  u: UserDto | null = null;
  error = '';

  constructor(private http: HttpClient, private route: ActivatedRoute) {}

  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.load();
  }

  load() {
    this.error = '';
    this.http.get<UserDto>(`${environment.apiUrl}/admin/users/${this.id}`).subscribe({
      next: (dto) => {
        this.u = { ...dto, roles: Array.isArray(dto.roles) ? dto.roles : [] };
      },
      error: (e) => {
        this.u = null;
        this.error = e?.error?.message || e?.error || 'Erreur chargement';
      }
    });
  }

  hasPhoto(u: UserDto): boolean {
    return !!(u.photoUrl || '').trim();
  }

  resolvePhoto(photoUrl?: string | null): string {
    const v = (photoUrl ?? '').trim();
    if (!v) return '';
    if (v.startsWith('/uploads/')) return environment.apiUrl.replace('/api', '') + v;
    return v;
  }

  roleBadgeClass(role: string) {
    switch (role) {
      case 'ADMIN': return 'bg-indigo-50 border-indigo-200 text-indigo-700';
      case 'AVOCAT': return 'bg-amber-50 border-amber-200 text-amber-700';
      case 'ASSISTANTE_BUREAU': return 'bg-emerald-50 border-emerald-200 text-emerald-700';
      case 'ASSISTANTE_TRIBUNAL': return 'bg-sky-50 border-sky-200 text-sky-700';
      default: return 'bg-slate-50 border-slate-200 text-slate-700';
    }
  }

  roleIcon(role: string) {
    switch (role) {
      case 'ADMIN': return 'bi-shield-fill';
      case 'AVOCAT': return 'bi-briefcase-fill';
      case 'ASSISTANTE_BUREAU': return 'bi-headset';
      case 'ASSISTANTE_TRIBUNAL': return 'bi-building';
      default: return 'bi-person-badge-fill';
    }
  }
}