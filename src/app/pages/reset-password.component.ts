import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Component({
  standalone: true,
  selector: 'app-reset-password',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-slate-100 flex items-center justify-center p-6">
      <div class="w-full max-w-md bg-white rounded-2xl shadow p-6">
        <h1 class="text-2xl font-extrabold text-slate-900">Réinitialiser le mot de passe</h1>
        <p class="text-slate-600 mt-2 mb-6">
          Entrez votre nouveau mot de passe.
        </p>

        <!-- Si pas de token dans URL -->
        <div *ngIf="!token" class="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-700 text-sm">
          Lien de réinitialisation invalide ou manquant (token absent).
        </div>

        <form (ngSubmit)="submit()" class="space-y-4">
          <!-- ✅ Champ token caché pour l'utilisateur -->
          <input type="hidden" [(ngModel)]="token" name="token" />

          <div>
            <label class="block text-sm font-semibold mb-2">Nouveau mot de passe</label>
            <input
              [(ngModel)]="newPassword"
              name="newPassword"
              type="password"
              required
              minlength="6"
              class="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>

          <button
            type="submit"
            [disabled]="loading || !token || !newPassword"
            class="w-full rounded-xl bg-slate-900 text-white font-bold py-3 disabled:opacity-50"
          >
            {{ loading ? 'Validation...' : 'Valider' }}
          </button>

          <button
            type="button"
            (click)="goLogin()"
            class="w-full rounded-xl border border-slate-300 py-3"
          >
            Retour connexion
          </button>
        </form>

        <p *ngIf="success" class="mt-4 text-green-700 font-semibold">
          Mot de passe réinitialisé avec succès.
        </p>

        <p *ngIf="error" class="mt-4 text-rose-600">
          {{ error }}
        </p>
      </div>
    </div>
  `
})
export class ResetPasswordComponent implements OnInit {
  token = '';
  newPassword = '';
  loading = false;
  success = false;
  error = '';

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
  }

  submit() {
    if (!this.token) {
      this.error = 'Token manquant dans le lien.';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = false;

    this.http.post(`${environment.apiUrl}/auth/reset-password`, {
      token: this.token,
      newPassword: this.newPassword
    }).subscribe({
      next: () => {
        this.loading = false;
        this.success = true;
        setTimeout(() => this.router.navigateByUrl('/login'), 1500);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Échec de réinitialisation.';
      }
    });
  }

  goLogin() {
    this.router.navigateByUrl('/login');
  }
}