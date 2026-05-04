import { Component, ElementRef, HostListener, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs/operators';

import { AuthService } from '../services/auth.service';
import { resolvePhotoUrl } from '../utils/photo.util';

@Component({
  standalone: true,
  selector: 'app-layout',
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="min-h-screen bg-slate-50">
      <!-- Sidebar -->
      <aside class="fixed inset-y-0 left-0 z-40 w-64 bg-slate-950 text-white shadow-2xl">
        <div class="flex h-full flex-col">

          <div class="border-b border-slate-800 px-6 py-6">
            <h1 class="text-3xl font-extrabold tracking-tight text-blue-400">SysJuri</h1>
            <p class="mt-1 text-xs text-slate-400">Gestion Juridique</p>
          </div>

          <nav class="flex-1 space-y-2 p-4">
            <a
              routerLink="/dashboard"
              routerLinkActive="bg-blue-600 text-white shadow-lg"
              class="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              <span>📊</span>
              <span>Dashboard</span>
            </a>

            <a
              routerLink="/task-dashboard"
              routerLinkActive="bg-blue-600 text-white shadow-lg"
              class="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              <span>🧠</span>
              <span>Tableau tâches</span>
            </a>

            <a
              routerLink="/agenda"
              routerLinkActive="bg-blue-600 text-white shadow-lg"
              class="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              <span>📅</span>
              <span>Agenda</span>
            </a>

            <a
              routerLink="/deadlines"
              routerLinkActive="bg-blue-600 text-white shadow-lg"
              class="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              <span>⏳</span>
              <span>Délais</span>
            </a>

            <!-- Nouveaux menus Sprint 4 -->
            <a
              routerLink="/tasks"
              routerLinkActive="bg-blue-600 text-white shadow-lg"
              class="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              <span>🧩</span>
              <span>Tâches internes</span>
            </a>

            <a
              routerLink="/client-notifications"
              routerLinkActive="bg-blue-600 text-white shadow-lg"
              class="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              <span>✉️</span>
              <span>Notifications client</span>
            </a>

            <a
              routerLink="/consultations"
              routerLinkActive="bg-blue-600 text-white shadow-lg"
              class="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              <span>💼</span>
              <span>Consultations</span>
            </a>

            <a
              *ngIf="isAdmin"
              routerLink="/admin/users"
              routerLinkActive="bg-blue-600 text-white shadow-lg"
              class="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              <span>👥</span>
              <span>Utilisateurs</span>
            </a>

            <a
              routerLink="/dossiers"
              routerLinkActive="bg-blue-600 text-white shadow-lg"
              class="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              <span>📁</span>
              <span>Dossiers</span>
            </a>

            <a
              *ngIf="isAdmin"
              routerLink="/admin/audit"
              routerLinkActive="bg-blue-600 text-white shadow-lg"
              class="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              <span>🧾</span>
              <span>Audit</span>
            </a>
          </nav>

          <div class="border-t border-slate-800 px-4 py-4 text-xs text-slate-400">
            <p>© 2026 SysJuri</p>
            <p>Tous droits réservés</p>
          </div>
        </div>
      </aside>

      <!-- Main -->
      <div class="ml-64 flex min-h-screen flex-col">
        <header class="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-8 py-4">
          <div>
            <h2 class="text-xl font-bold text-slate-900">
              Bienvenue, {{ (auth.me$ | async)?.nom || 'Utilisateur' }} 👋
            </h2>
            <p class="text-sm text-slate-500">Gestion juridique centralisée</p>
          </div>

          <div class="relative flex items-center gap-3" #menuRoot>
            <button
              type="button"
              class="grid h-10 w-10 place-items-center rounded-xl text-slate-700 transition hover:bg-slate-100"
              title="Notifications"
            >
              🔔
            </button>

            <button
              type="button"
              (click)="toggleMenu()"
              class="flex items-center gap-3 rounded-2xl px-3 py-2 transition hover:bg-slate-100"
              title="Compte"
            >
              <img
                [src]="(avatarUrl$ | async) || fallbackAvatar"
                class="h-10 w-10 rounded-full border border-slate-200 object-cover"
                alt="avatar"
                (error)="onImgError($event)"
              />
              <div class="hidden text-left md:block">
                <p class="text-sm font-bold text-slate-800">
                  {{ (auth.me$ | async)?.nom || 'Compte' }}
                </p>
              </div>
              <span class="text-slate-500">▾</span>
            </button>

            <div
              *ngIf="menuOpen"
              class="absolute right-0 top-14 z-50 w-52 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
            >
              <a
                routerLink="/profile"
                (click)="closeMenu()"
                class="flex items-center gap-3 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <span>👤</span>
                <span>Profil</span>
              </a>

              <button
                type="button"
                (click)="logout()"
                class="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
              >
                <span>🚪</span>
                <span>Déconnexion</span>
              </button>
            </div>
          </div>
        </header>

        <main class="flex-1 overflow-auto p-8">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `
})
export class LayoutComponent {
  private router = inject(Router);
  public auth = inject(AuthService);

  @ViewChild('menuRoot', { static: true }) menuRoot!: ElementRef<HTMLElement>;

  menuOpen = false;
  fallbackAvatar = 'https://i.pravatar.cc/80';

  avatarUrl$ = this.auth.me$.pipe(
    map(me => resolvePhotoUrl(me?.photoUrl))
  );

  get isAdmin(): boolean {
    return this.auth.hasRole('ADMIN');
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  onImgError(ev: Event): void {
    (ev.target as HTMLImageElement).src = this.fallbackAvatar;
  }

  @HostListener('document:click', ['$event'])
  onDocClick(ev: MouseEvent): void {
    if (!this.menuOpen) return;
    const target = ev.target as HTMLElement;
    if (this.menuRoot?.nativeElement && !this.menuRoot.nativeElement.contains(target)) {
      this.menuOpen = false;
    }
  }

  @HostListener('document:keydown.escape')
  onEsc(): void {
    this.menuOpen = false;
  }

  logout(): void {
    this.menuOpen = false;
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}