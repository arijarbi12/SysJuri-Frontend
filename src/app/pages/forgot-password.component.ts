import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="min-h-screen flex items-center justify-center bg-gray-50 p-4">
    <div class="bg-white w-full max-w-md rounded-2xl shadow p-6">
      <h1 class="text-2xl font-bold text-blue-900 mb-2">Mot de passe oublié</h1>
      <p class="text-gray-600 mb-5">Entrez votre email. Vous recevrez un lien de réinitialisation.</p>

      <form (ngSubmit)="submit()" class="space-y-3">
        <input [(ngModel)]="email" name="email" class="w-full border rounded-xl px-3 py-3"
               placeholder="email@cabinet.tn" type="email" required />

        <button [disabled]="loading || !email.trim()"
                class="w-full bg-yellow-400 hover:bg-yellow-500 disabled:opacity-60 text-blue-900 font-bold rounded-xl py-3">
          {{ loading ? 'Envoi...' : 'Envoyer' }}
        </button>
      </form>

      <p class="text-red-600 mt-3" *ngIf="error">{{error}}</p>
      <p class="text-green-700 mt-3" *ngIf="message">{{message}}</p>
    </div>
  </div>
  `
})
export class ForgotPasswordComponent {
  email = '';
  error = '';
  message = '';
  loading = false;

  constructor(private http: HttpClient) {}

  submit() {
    this.error = '';
    this.message = '';
    this.loading = true;

    this.http.post<{ message?: string }>(`${environment.apiUrl}/auth/forgot-password`, { email: this.email.trim() })
      .subscribe({
        next: (r) => {
          this.message = r?.message || 'Si cet email existe, un lien de réinitialisation a été envoyé.';
          this.loading = false;
        },
        error: (e) => {
          this.error = e?.error?.message || e?.error || 'Erreur';
          this.loading = false;
        }
      });
  }
}