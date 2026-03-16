import { Component, ElementRef, HostListener, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { map } from 'rxjs/operators';

import { AuthService } from '../services/auth.service';
import { resolvePhotoUrl } from '../utils/photo.util';

@Component({
  standalone: true,
  selector: 'app-layout',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen bg-slate-50">

      <!-- ✅ Sidebar FIXED -->
      <aside class="fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-white">
        <div class="h-full flex flex-col">

          <div class="p-6 border-b border-slate-800">
            <h1 class="text-2xl font-bold text-blue-400">SysJuri</h1>
            <p class="text-xs text-slate-400 mt-1">Gestion Juridique</p>
          </div>

          <nav class="flex-1 p-4 space-y-2">
            <a routerLink="/dashboard" routerLinkActive="bg-blue-600"
               class="block px-4 py-3 rounded-xl hover:bg-slate-800 transition">
              <span class="mr-2">📊</span> Dashboard
            </a>

          

            <a *ngIf="isAdmin" routerLink="/admin/users" routerLinkActive="bg-blue-600"
               class="block px-4 py-3 rounded-xl hover:bg-slate-800 transition">
              <span class="mr-2">👥</span> Utilisateurs
            </a>

            <a routerLink="/admin/cases" routerLinkActive="bg-blue-600"
               class="block px-4 py-3 rounded-xl hover:bg-slate-800 transition">
              <span class="mr-2">📋</span> Dossiers
            </a>

            <a routerLink="/admin/documents" routerLinkActive="bg-blue-600"
               class="block px-4 py-3 rounded-xl hover:bg-slate-800 transition">
              <span class="mr-2">📄</span> Documents
            </a>

            <a *ngIf="isAdmin" routerLink="/admin/audit" routerLinkActive="bg-blue-600"
               class="block px-4 py-3 rounded-xl hover:bg-slate-800 transition">
              <span class="mr-2">🧾</span> Audit
            </a>
          </nav>

          <div class="p-4 border-t border-slate-800 text-xs text-slate-400">
            <p>© 2026 SysJuri</p>
            <p>Tous droits réservés</p>
          </div>

        </div>
      </aside>

      <!-- ✅ MAIN : décalé à droite de la sidebar -->
      <div class="ml-64 min-h-screen flex flex-col">

        <!-- Header -->
        <header class="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center">
          <div>
            <h2 class="text-xl font-semibold text-gray-900">
              Bienvenue, {{ (auth.me$ | async)?.nom || 'Utilisateur' }}
            </h2>
            <p class="text-sm text-gray-600">Gestion juridique centralisée</p>
          </div>

          <!-- Right menu -->
          <div class="flex items-center gap-3 relative" #menuRoot>
            <button type="button"
              class="h-10 w-10 grid place-items-center rounded-xl hover:bg-gray-100 text-gray-700"
              title="Notifications">
              🔔
            </button>

            <button type="button"
              (click)="toggleMenu()"
              class="flex items-center gap-2 hover:bg-gray-100 px-3 py-2 rounded-xl"
              title="Compte">
              <img
                [src]="(avatarUrl$ | async) || fallbackAvatar"
                class="w-9 h-9 rounded-full object-cover border"
                alt="avatar"
                (error)="onImgError($event)"
              />
              <span class="text-sm font-semibold text-gray-800 hidden md:inline">
                {{ (auth.me$ | async)?.nom || 'Compte' }}
              </span>
              <span class="text-gray-500">▾</span>
            </button>

            <div *ngIf="menuOpen"
              class="absolute right-0 top-12 w-48 bg-white border rounded-2xl shadow-lg overflow-hidden z-50">
              <a routerLink="/profile"
                 (click)="closeMenu()"
                 class="flex items-center gap-2 px-4 py-3 hover:bg-gray-50 text-sm">
                <span>👤</span> Profil
              </a>

              <button type="button"
                (click)="logout()"
                class="w-full flex items-center gap-2 text-left px-4 py-3 hover:bg-gray-50 text-sm text-red-600">
                <span>🚪</span> Déconnexion
              </button>
            </div>
          </div>
        </header>

        <!-- Content -->
        <main class="flex-1 overflow-auto p-8">
          <ng-content></ng-content>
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

  toggleMenu() { this.menuOpen = !this.menuOpen; }
  closeMenu() { this.menuOpen = false; }

  onImgError(ev: Event) {
    (ev.target as HTMLImageElement).src = this.fallbackAvatar;
  }

  @HostListener('document:click', ['$event'])
  onDocClick(ev: MouseEvent) {
    if (!this.menuOpen) return;
    const t = ev.target as HTMLElement;
    if (this.menuRoot?.nativeElement && !this.menuRoot.nativeElement.contains(t)) {
      this.menuOpen = false;
    }
  }

  @HostListener('document:keydown.escape')
  onEsc() { this.menuOpen = false; }

  logout() {
    this.menuOpen = false;
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}