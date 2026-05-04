import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';

import { environment } from '../../../environments/environment';

type RoleType = 'ADMIN' | 'AVOCAT' | 'ASSISTANTE_BUREAU' | 'ASSISTANTE_TRIBUNAL';
type SexeType = 'HOMME' | 'FEMME' | 'AUTRE' | '' | null;

type AdminUserDto = {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  role?: RoleType | string | null;
  roles?: (RoleType | string)[] | null;
  active: boolean;
  banned?: boolean;
  photoUrl?: string | null;
  tel?: string | null;
  cin?: string | null;
  sexe?: SexeType | string | null;
  ville?: string | null;
  specialite?: string | null;
};

type Page<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
};

@Component({
  standalone: true,
  selector: 'app-admin-users',
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="space-y-4">

      <!-- Header page -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 class="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
            Gestion des Utilisateurs
          </h1>
          <div class="mt-1 text-xs text-slate-600 flex items-center gap-2">
            <span class="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1">
              <i class="bi bi-people-fill text-blue-600"></i>
              <span>Total</span>
              <span class="font-extrabold text-slate-900">{{ totalElements }}</span>
            </span>
          </div>
        </div>

        <a
          routerLink="/admin/users/new"
          class="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-2 text-white text-sm font-bold hover:bg-blue-700 transition shadow-sm"
        >
          <i class="bi bi-person-plus-fill"></i>
          Nouveau
        </a>
      </div>

      <!-- Filters -->
      <div class="bg-white rounded-2xl border border-slate-100 shadow-sm p-2 relative">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">

          <!-- Search -->
          <div class="md:col-span-6 relative">
            <i class="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[11px]"></i>
            <input
              [(ngModel)]="q"
              (ngModelChange)="onSearchChange()"
              class="w-full h-9 rounded-xl border border-slate-200 bg-white pl-8 pr-3 text-[12px]
                     outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition"
              placeholder="Recherche nom, prénom ou email..."
            />
          </div>

          <!-- Role -->
          <div class="md:col-span-3 relative">
            <i class="bi bi-shield-lock-fill absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[11px]"></i>
            <select
              [(ngModel)]="roleFilter"
              (ngModelChange)="page=0; reload()"
              class="w-full h-9 rounded-xl border border-slate-200 bg-white pl-8 pr-3 text-[12px]
                     outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition"
            >
              <option value="">Tous rôles</option>
              <option value="ADMIN">ADMIN</option>
              <option value="AVOCAT">AVOCAT</option>
              <option value="ASSISTANTE_BUREAU">ASSISTANTE_BUREAU</option>
              <option value="ASSISTANTE_TRIBUNAL">ASSISTANTE_TRIBUNAL</option>
            </select>
          </div>

          <!-- Active -->
          <div class="md:col-span-3 relative">
            <i class="bi bi-person-check-fill absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[11px]"></i>
            <select
              [(ngModel)]="active"
              (ngModelChange)="page=0; reload()"
              class="w-full h-9 rounded-xl border border-slate-200 bg-white pl-8 pr-3 text-[12px]
                     outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition"
            >
              <option [ngValue]="null">Tous statuts</option>
              <option [ngValue]="true">Actifs</option>
              <option [ngValue]="false">Inactifs</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Error -->
      <div
        *ngIf="error"
        class="rounded-xl border border-red-200 bg-red-50 text-red-700 px-3 py-2 text-xs"
      >
        <i class="bi bi-exclamation-triangle-fill mr-2"></i>{{ error }}
      </div>

      <!-- Table -->
      <div class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div class="table-x-scroll overflow-x-auto w-full">
          <table class="w-full text-[11px] md:text-[12px] min-w-[1400px]">
            <thead class="bg-slate-900 text-white sticky top-0 z-10">
              <tr>
                <th class="px-3 py-2 text-left w-[80px]">Photo</th>
                <th class="px-3 py-2 text-left w-[170px]">Nom</th>
                <th class="px-3 py-2 text-left w-[170px]">Prénom</th>
                <th class="px-3 py-2 text-left w-[230px]">Email</th>
                <th class="px-3 py-2 text-left w-[105px]">Sexe</th>
                <th class="px-3 py-2 text-left w-[150px]">Ville</th>
                <th class="px-3 py-2 text-left w-[150px]">Téléphone</th>
                <th class="px-3 py-2 text-left w-[140px]">CIN</th>
                <th class="px-3 py-2 text-left w-[220px]">Spécialité</th>
                <th class="px-3 py-2 text-left w-[240px]">Rôles</th>
                <th class="px-3 py-2 text-left w-[115px]">Statut</th>
                <th class="px-3 py-2 text-right w-[190px]">Actions</th>
              </tr>
            </thead>

            <tbody>
              <tr *ngFor="let u of users" class="border-t hover:bg-slate-50 transition align-top">

                <!-- Photo -->
                <td class="px-3 py-2">
                  <div class="w-9 h-9 rounded-full border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center">
                    <img
                      *ngIf="hasPhoto(u)"
                      [src]="resolvePhoto(u)"
                      class="w-full h-full object-cover"
                      alt="avatar"
                    />
                    <i *ngIf="!hasPhoto(u)" class="bi bi-person-fill text-slate-400 text-base"></i>
                  </div>
                </td>

                <!-- Nom -->
                <td class="px-3 py-2">
                  <div class="font-extrabold text-slate-900 truncate max-w-[160px]">{{ u.nom || '—' }}</div>
                  <div class="mt-1">
                    <span
                      class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 border text-[10px] whitespace-nowrap"
                      [ngClass]="u.banned
                        ? 'bg-rose-50 border-rose-200 text-rose-700'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-700'"
                    >
                      <i class="bi" [ngClass]="u.banned ? 'bi-lock-fill' : 'bi-unlock-fill'"></i>
                      {{ u.banned ? 'Banni' : 'Non banni' }}
                    </span>
                  </div>
                </td>

                <!-- Prénom -->
                <td class="px-3 py-2">
                  <div class="font-extrabold text-slate-900 truncate max-w-[160px]">{{ u.prenom || '—' }}</div>
                  <div class="mt-1" *ngIf="hasRole(u, 'ADMIN')">
                    <span
                      class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 border bg-indigo-50 border-indigo-200 text-indigo-700 text-[10px] font-extrabold whitespace-nowrap"
                    >
                      <i class="bi bi-shield-fill"></i> ADMIN
                    </span>
                  </div>
                </td>

                <!-- Email -->
                <td class="px-3 py-2">
                  <div class="flex items-center gap-2 min-w-0">
                    <i class="bi bi-envelope-fill text-indigo-600"></i>
                    <span class="truncate max-w-[210px]">{{ u.email }}</span>
                  </div>
                </td>

                <!-- Sexe -->
                <td class="px-3 py-2">
                  <span
                    class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold border whitespace-nowrap"
                    [ngClass]="sexBadge(u.sexe)"
                  >
                    <i class="bi bi-gender-ambiguous"></i>
                    {{ u.sexe || '—' }}
                  </span>
                </td>

                <!-- Ville -->
                <td class="px-3 py-2">
                  <div class="flex items-center gap-2">
                    <i class="bi bi-geo-alt-fill text-slate-400"></i>
                    <span class="truncate max-w-[130px]">{{ u.ville || '—' }}</span>
                  </div>
                </td>

                <!-- Téléphone -->
                <td class="px-3 py-2">
                  <div class="flex items-center gap-2">
                    <i class="bi bi-telephone-fill text-slate-400"></i>
                    <span class="truncate max-w-[140px]">{{ u.tel || '—' }}</span>
                  </div>
                </td>

                <!-- CIN -->
                <td class="px-3 py-2">
                  <div class="flex items-center gap-2">
                    <i class="bi bi-credit-card-2-front-fill text-slate-400"></i>
                    <span class="truncate max-w-[120px]">{{ u.cin || '—' }}</span>
                  </div>
                </td>

                <!-- Specialité -->
                <td class="px-3 py-2">
                  <span
                    class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold border bg-amber-50 border-amber-200 text-amber-800 whitespace-nowrap"
                  >
                    <i class="bi bi-journal-text"></i>
                    <span class="truncate max-w-[180px]">{{ u.specialite || '—' }}</span>
                  </span>
                </td>

                <!-- Rôles -->
                <td class="px-3 py-2">
                  <div class="flex flex-wrap gap-1.5">
                    <span
                      *ngFor="let r of rolesOf(u)"
                      class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold border whitespace-nowrap"
                      [ngClass]="roleBadgeClass(r)"
                    >
                      <i class="bi text-[10px]" [ngClass]="roleIcon(r)"></i>
                      {{ r }}
                    </span>
                    <span *ngIf="rolesOf(u).length === 0" class="text-[10px] text-slate-500">—</span>
                  </div>
                </td>

                <!-- Statut -->
                <td class="px-3 py-2">
                  <span
                    class="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold border whitespace-nowrap"
                    [ngClass]="u.active
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-rose-50 border-rose-200 text-rose-700'"
                  >
                    <i class="bi" [ngClass]="u.active ? 'bi-person-check-fill' : 'bi-person-x-fill'"></i>
                    {{ u.active ? 'Actif' : 'Inactif' }}
                  </span>
                </td>

                <!-- Actions -->
                <td class="px-3 py-2 text-right" (click)="$event.stopPropagation()">
                  <div class="inline-flex gap-2">
                    <a
                      [routerLink]="['/admin/users', u.id]"
                      class="w-9 h-9 inline-flex items-center justify-center rounded-2xl border bg-white hover:bg-slate-100 transition"
                      title="Détails"
                      (click)="$event.stopPropagation()"
                    >
                      <i class="bi bi-eye-fill"></i>
                    </a>

                    <button
                      type="button"
                      (click)="goEdit(u, $event)"
                      class="w-9 h-9 inline-flex items-center justify-center rounded-2xl bg-blue-600 text-white hover:bg-blue-700 transition shadow-sm"
                      title="Modifier"
                    >
                      <i class="bi bi-pencil-square"></i>
                    </button>

                    <button
                      type="button"
                      (click)="toggleBan(u); $event.stopPropagation()"
                      class="w-9 h-9 inline-flex items-center justify-center rounded-2xl text-white transition shadow-sm"
                      [ngClass]="u.banned ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-700 hover:bg-slate-800'"
                      [title]="u.banned ? 'Unban' : 'Ban'"
                    >
                      <i class="bi" [ngClass]="u.banned ? 'bi-unlock-fill' : 'bi-lock-fill'"></i>
                    </button>

                    <button
                      type="button"
                      (click)="remove(u); $event.stopPropagation()"
                      class="w-9 h-9 inline-flex items-center justify-center rounded-2xl bg-rose-600 text-white hover:bg-rose-700 transition shadow-sm"
                      title="Supprimer"
                    >
                      <i class="bi bi-trash-fill"></i>
                    </button>
                  </div>
                </td>
              </tr>

              <tr *ngIf="users.length === 0">
                <td colspan="12" class="px-3 py-8 text-center text-slate-500 text-xs">
                  <i class="bi bi-inbox-fill mr-2"></i>Aucun utilisateur trouvé
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Footer -->
        <div class="border-t bg-slate-50 px-4 py-3 flex flex-col md:flex-row items-center justify-between gap-2">
          <div class="text-xs text-slate-600">
            Page <b class="text-slate-900">{{ page + 1 }}</b> / <b class="text-slate-900">{{ totalPages || 1 }}</b>
          </div>

          <div class="flex items-center gap-2">
            <select
              [(ngModel)]="size"
              (ngModelChange)="page=0; reload()"
              class="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none
                     focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition"
            >
              <option [ngValue]="5">5</option>
              <option [ngValue]="10">10</option>
              <option [ngValue]="15">15</option>
              <option [ngValue]="20">20</option>
            </select>

            <button
              (click)="prev()"
              [disabled]="page === 0"
              class="h-9 inline-flex items-center gap-1 rounded-xl border bg-white px-3 text-xs disabled:opacity-50 hover:bg-slate-100 transition"
            >
              <i class="bi bi-chevron-left"></i> Précédent
            </button>

            <button
              (click)="next()"
              [disabled]="page >= totalPages - 1"
              class="h-9 inline-flex items-center gap-1 rounded-xl border bg-white px-3 text-xs disabled:opacity-50 hover:bg-slate-100 transition"
            >
              Suivant <i class="bi bi-chevron-right"></i>
            </button>
          </div>
        </div>
      </div>

      <style>
        .table-x-scroll::-webkit-scrollbar { height: 10px; }
        .table-x-scroll::-webkit-scrollbar-track { background: #f1f5f9; }
        .table-x-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 999px; }
        .table-x-scroll::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      </style>
    </div>
  `
})
export class AdminUsersComponent implements OnInit {
  readonly ALL_ROLES: RoleType[] = ['ADMIN', 'AVOCAT', 'ASSISTANTE_BUREAU', 'ASSISTANTE_TRIBUNAL'];

  users: AdminUserDto[] = [];
  error = '';

  q = '';
  roleFilter: '' | RoleType = '';
  active: boolean | null = null;

  page = 0;
  size = 5;
  totalElements = 0;
  totalPages = 0;

  private searchTimer: any = null;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.reload();
  }

  onSearchChange(): void {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      this.page = 0;
      this.reload();
    }, 250);
  }

  reload(): void {
    this.error = '';

    let params = new HttpParams()
      .set('page', this.page)
      .set('size', this.size);

    if (this.q.trim()) params = params.set('q', this.q.trim());
    if (this.roleFilter) params = params.set('role', this.roleFilter);
    if (this.active !== null) params = params.set('active', this.active);

    this.http.get<Page<AdminUserDto>>(`${environment.apiUrl}/admin/users`, { params }).subscribe({
      next: (p) => {
        const content = Array.isArray(p?.content) ? p.content : [];
        this.users = content.map(u => this.normalizeUser(u));
        this.totalElements = p?.totalElements ?? 0;
        this.totalPages = p?.totalPages ?? 0;
        this.page = p?.number ?? this.page;
      },
      error: (e) => {
        this.users = [];
        this.totalElements = 0;
        this.totalPages = 0;
        this.error =
          e?.error?.message ||
          (typeof e?.error === 'string' ? e.error : null) ||
          'Erreur chargement';
      }
    });
  }

  private normalizeUser(u: AdminUserDto): AdminUserDto {
    return {
      ...u,
      prenom: (u as any).prenom ?? '',
      roles: this.rolesOf(u),
      banned: !!u.banned,
      active: u.active !== false,
      tel: u.tel ?? null,
      cin: u.cin ?? null,
      ville: u.ville ?? null,
      specialite: u.specialite ?? null,
      sexe: (u.sexe as any) ?? '',
      photoUrl: u.photoUrl ?? null
    };
  }

  prev(): void {
    if (this.page > 0) {
      this.page--;
      this.reload();
    }
  }

  next(): void {
    if (this.page < this.totalPages - 1) {
      this.page++;
      this.reload();
    }
  }

  rolesOf(u: AdminUserDto): RoleType[] {
    const fromRoles = Array.isArray(u.roles) ? u.roles : [];
    const fromRole = u.role ? [u.role] : [];
    const raw = [...fromRoles, ...fromRole]
      .map(x => (x ?? '').toString().trim())
      .filter(Boolean);

    const cleaned = raw.filter(r => this.ALL_ROLES.includes(r as RoleType)) as RoleType[];
    return Array.from(new Set(cleaned));
  }

  hasRole(u: AdminUserDto, r: RoleType): boolean {
    return this.rolesOf(u).includes(r);
  }

  toggleBan(u: AdminUserDto): void {
    this.error = '';

    const url = u.banned
      ? `${environment.apiUrl}/admin/users/${u.id}/unban`
      : `${environment.apiUrl}/admin/users/${u.id}/ban`;

    this.http.patch<any>(url, null).subscribe({
      next: (dto) => {
        u.banned = !!dto?.banned;
      },
      error: (e) => {
        this.error = e?.error?.message || 'Erreur ban/unban';
      }
    });
  }

  remove(u: AdminUserDto): void {
    if (!confirm(`Supprimer ${u.email} ?`)) return;

    this.error = '';
    this.http.delete(`${environment.apiUrl}/admin/users/${u.id}`).subscribe({
      next: () => {
        if (this.users.length === 1 && this.page > 0) this.page--;
        this.reload();
      },
      error: (e) => {
        this.error = e?.error?.message || 'Erreur suppression';
      }
    });
  }

  sexBadge(sexe: any): string {
    const s = (sexe ?? '').toString().toUpperCase();
    if (s === 'HOMME') return 'bg-sky-50 border-sky-200 text-sky-700';
    if (s === 'FEMME') return 'bg-pink-50 border-pink-200 text-pink-700';
    if (s === 'AUTRE') return 'bg-violet-50 border-violet-200 text-violet-700';
    return 'bg-slate-50 border-slate-200 text-slate-600';
  }

  hasPhoto(u: AdminUserDto): boolean {
    return (u.photoUrl ?? '').toString().trim().length > 0;
  }

  resolvePhoto(u: AdminUserDto): string {
    const v = (u.photoUrl ?? '').toString().trim();
    if (!v) return '';

    if (v.startsWith('/uploads/')) {
      return environment.apiUrl.replace('/api', '') + v;
    }

    return v;
  }

  roleBadgeClass(role: string): string {
    switch (role) {
      case 'ADMIN':
        return 'bg-indigo-50 border-indigo-200 text-indigo-700';
      case 'AVOCAT':
        return 'bg-amber-50 border-amber-200 text-amber-700';
      case 'ASSISTANTE_BUREAU':
        return 'bg-emerald-50 border-emerald-200 text-emerald-700';
      case 'ASSISTANTE_TRIBUNAL':
        return 'bg-sky-50 border-sky-200 text-sky-700';
      default:
        return 'bg-slate-50 border-slate-200 text-slate-700';
    }
  }

  roleIcon(role: string): string {
    switch (role) {
      case 'ADMIN':
        return 'bi-shield-fill';
      case 'AVOCAT':
        return 'bi-briefcase-fill';
      case 'ASSISTANTE_BUREAU':
        return 'bi-headset';
      case 'ASSISTANTE_TRIBUNAL':
        return 'bi-building';
      default:
        return 'bi-person-badge-fill';
    }
  }

  goEdit(u: AdminUserDto, ev?: Event): void {
    ev?.preventDefault();
    ev?.stopPropagation();
    this.router.navigate(['/admin/users', u.id, 'edit']);
  }
}