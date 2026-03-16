import { Component, OnInit, inject, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { take } from 'rxjs/operators';

import { environment } from '../../environments/environment';
import { LayoutComponent } from '../components/layout.component';
import { AuthService, MeDto } from '../services/auth.service';
import { resolvePhotoUrl } from '../utils/photo.util';

type Tab = 'info' | 'password';

@Component({
  standalone: true,
  selector: 'app-profile',
  imports: [CommonModule, FormsModule, LayoutComponent],
  template: `
  <app-layout>
    <div class="max-w-5xl mx-auto space-y-6">

      <!-- Header card -->
      <div class="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 flex flex-col md:flex-row gap-6 md:items-center">
        <!-- Avatar -->
        <div class="relative w-28 h-28 shrink-0">
          <img
            [src]="avatarUrl || fallbackAvatar"
            class="w-28 h-28 rounded-full object-cover border-4 border-white shadow"
            (error)="avatarUrl = fallbackAvatar"
            alt="avatar"
          />

          <!-- Overlay button like capture -->
          <button type="button"
            (click)="openFilePicker()"
            class="absolute left-1/2 -translate-x-1/2 bottom-1 px-3 py-1.5 rounded-full
                   bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow">
            📷 Changer
          </button>

          <input #fileInput type="file" accept="image/*" class="hidden" (change)="onFileSelected($event)" />
        </div>

        <!-- Infos -->
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-3">
            <h1 class="text-2xl font-extrabold text-slate-900 truncate">{{ me?.nom || '—' }}</h1>
            <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold border"
                  [ngClass]="me?.role === 'ADMIN' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-sky-50 border-sky-200 text-sky-700'">
              🛡️ {{ me?.role || '—' }}
            </span>
          </div>
          <div class="text-slate-500 text-sm mt-1 flex items-center gap-2">
            ✉️ <span class="truncate">{{ me?.email || '—' }}</span>
          </div>

          <div *ngIf="uploading" class="mt-3 text-sm text-slate-600">⏳ Upload photo...</div>
          <div *ngIf="uploadError" class="mt-3 text-sm text-rose-600">{{ uploadError }}</div>
        </div>
      </div>

      <!-- Tabs card -->
      <div class="bg-white rounded-3xl shadow-sm border border-slate-100">
        <!-- tabs -->
        <div class="px-6 pt-5">
          <div class="flex gap-6 border-b">
            <button type="button"
              (click)="tab='info'"
              class="pb-3 font-bold text-sm"
              [ngClass]="tab==='info' ? 'text-blue-700 border-b-2 border-blue-600' : 'text-slate-500'">
              👤 Informations
            </button>

            <button type="button"
              (click)="tab='password'"
              class="pb-3 font-bold text-sm"
              [ngClass]="tab==='password' ? 'text-blue-700 border-b-2 border-blue-600' : 'text-slate-500'">
              🔒 Mot de passe
            </button>
          </div>
        </div>

        <!-- content -->
        <div class="p-6">
          <!-- INFO -->
          <div *ngIf="tab==='info'" class="space-y-5">
            <div class="grid md:grid-cols-2 gap-4">
              <div>
                <label class="text-xs font-bold text-slate-600">Nom</label>
                <input [(ngModel)]="nom"
                  class="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none
                         focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition"
                  placeholder="Nom" />
              </div>
              <div>
  <label class="text-xs font-bold text-slate-600">Prénom</label>
  <input [(ngModel)]="prenom"
    class="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none
           focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition"
    placeholder="Prénom" />
</div>

<div>
  <label class="text-xs font-bold text-slate-600">Sexe</label>
  <select [(ngModel)]="sexe"
    class="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none
           focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition">
    <option value="">—</option>
    <option value="HOMME">HOMME</option>
    <option value="FEMME">FEMME</option>
    <option value="AUTRE">AUTRE</option>
  </select>
</div>

<div>
  <label class="text-xs font-bold text-slate-600">Ville</label>
  <input [(ngModel)]="ville"
    class="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none
           focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition"
    placeholder="Ville" />
</div>

<div>
  <label class="text-xs font-bold text-slate-600">Spécialité</label>
  <input [(ngModel)]="specialite"
    class="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none
           focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition"
    placeholder="Spécialité" />
</div>

              <div>
                <label class="text-xs font-bold text-slate-600">Téléphone</label>
                <input [(ngModel)]="tel"
                  class="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none
                         focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition"
                  placeholder="Téléphone" />
              </div>

              <div>
                <label class="text-xs font-bold text-slate-600">CIN</label>
                <input [(ngModel)]="cin"
                  class="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none
                         focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition"
                  placeholder="CIN" />
              </div>

              <!-- tu peux ajouter "Prénom" si tu as ce champ en DB -->
              <div class="opacity-0 md:opacity-100"></div>
            </div>

            <div class="flex items-center gap-3">
              <button type="button" (click)="saveProfile()"
                class="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700
                       text-white font-extrabold text-sm shadow-sm">
                💾 Enregistrer les modifications
              </button>

              <span *ngIf="ok" class="text-emerald-700 font-bold text-sm">✅ Sauvegardé</span>
              <span *ngIf="error" class="text-rose-600 font-bold text-sm">{{ error }}</span>
            </div>
          </div>

          <!-- PASSWORD -->
          <div *ngIf="tab==='password'" class="space-y-5">
            <div class="grid gap-3 max-w-xl">
              <div>
                <label class="text-xs font-bold text-slate-600">Mot de passe actuel</label>
                <input [(ngModel)]="currentPassword" type="password"
                  class="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none
                         focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition" />
              </div>

              <div>
                <label class="text-xs font-bold text-slate-600">Nouveau mot de passe</label>
                <input [(ngModel)]="newPassword" type="password"
                  class="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none
                         focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition" />
              </div>

              <div>
                <label class="text-xs font-bold text-slate-600">Confirmer le mot de passe</label>
                <input [(ngModel)]="confirmPassword" type="password"
                  class="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none
                         focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition" />
              </div>
            </div>

            <div class="flex items-center gap-3">
              <button type="button" (click)="changePassword()"
                class="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-900 hover:bg-black
                       text-white font-extrabold text-sm shadow-sm">
                🔒 Modifier le mot de passe
              </button>

              <span *ngIf="ok" class="text-emerald-700 font-bold text-sm">✅ OK</span>
              <span *ngIf="error" class="text-rose-600 font-bold text-sm">{{ error }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </app-layout>
  `
})
export class ProfileComponent implements OnInit {
  private auth = inject(AuthService);
  private http = inject(HttpClient);

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  me: MeDto | null = null;
  tab: Tab = 'info';

  nom = '';
  tel = '';
  cin = '';
  prenom = '';
  sexe = '';
  ville = '';
  specialite = '';

  currentPassword = '';
  newPassword = '';
  confirmPassword = '';

  error = '';
  ok = false;

  uploading = false;
  uploadError = '';

  fallbackAvatar = 'https://i.pravatar.cc/150';
  avatarUrl = this.fallbackAvatar;

  ngOnInit(): void {
    this.me = this.auth.me$.value;
    this.syncFromMe(this.me);

    this.auth.me$.subscribe(m => {
      this.me = m;
      this.syncFromMe(m);
    });

    if (!this.me && this.auth.isLoggedIn()) {
      this.auth.fetchMe().pipe(take(1)).subscribe();
    }
  }

  private syncFromMe(m: MeDto | null) {
    this.nom = m?.nom ?? '';
    this.prenom = m?.prenom ?? '';   
    this.tel = m?.tel ?? '';
    this.cin = m?.cin ?? '';
    this.sexe = m?.sexe ?? '';             
    this.ville = m?.ville ?? '';          
    this.specialite = m?.specialite ?? '';  
    this.avatarUrl = resolvePhotoUrl(m?.photoUrl) || this.fallbackAvatar;
  }

  openFilePicker() {
    this.uploadError = '';
    this.fileInput?.nativeElement?.click();
  }

  onFileSelected(ev: Event) {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    // validations
    if (!file.type.startsWith('image/')) {
      this.uploadError = 'Veuillez choisir une image.';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.uploadError = 'Image trop grande (max 5MB).';
      return;
    }

    const fd = new FormData();
    fd.append('photo', file);

    this.uploading = true;
    this.uploadError = '';

    this.http.post<{ photoUrl: string }>(`${environment.apiUrl}/me/photo`, fd).subscribe({
      next: () => {
        // recharge /me pour mettre à jour header + tout
        this.auth.fetchMe().pipe(take(1)).subscribe({
          next: () => {
            this.uploading = false;
            // reset input (re-choisir même fichier possible)
            input.value = '';
          }
        });
      },
      error: (e) => {
        this.uploading = false;
        this.uploadError = e?.error?.message || e?.error || 'Erreur upload';
      }
    });
  }

  saveProfile() {
    this.error = '';
    this.ok = false;

    this.http.put(`${environment.apiUrl}/me`, {
      nom: this.nom,
      prenom: this.prenom,  
      tel: this.tel || null,
      cin: this.cin || null,
      sexe: this.sexe || null,
      ville: this.ville || null,
      specialite: this.specialite || null,  
    }).subscribe({
      next: () => {
        this.ok = true;
        this.auth.fetchMe().pipe(take(1)).subscribe();
      },
      error: (e) => this.error = e?.error?.message || e?.error || 'Erreur'
    });
  }

  changePassword() {
    this.error = '';
    this.ok = false;

    if (this.newPassword !== this.confirmPassword) {
      this.error = 'Les mots de passe ne correspondent pas';
      return;
    }

    this.http.patch(`${environment.apiUrl}/me/password`, {
      currentPassword: this.currentPassword,
      newPassword: this.newPassword
    }).subscribe({
      next: () => {
        this.ok = true;
        this.currentPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
      },
      error: (e) => this.error = e?.error?.message || e?.error || 'Erreur'
    });
  }
}
