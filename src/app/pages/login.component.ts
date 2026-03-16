import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { environment } from '../../environments/environment';

declare const grecaptcha: any;

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  selector: 'app-login',
  template: `
    <div class="min-h-screen bg-slate-50 flex flex-col lg:flex-row">

      <!-- LEFT (modern hero) -->
      <section class="relative hidden lg:flex lg:w-1/2 overflow-hidden">
        <div class="absolute inset-0 bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950"></div>
        <div class="absolute -top-24 -left-24 w-[420px] h-[420px] bg-yellow-400/20 rounded-full blur-3xl"></div>
        <div class="absolute -bottom-32 -right-32 w-[520px] h-[520px] bg-sky-400/20 rounded-full blur-3xl"></div>

        <div class="relative z-10 flex flex-col w-full p-12">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-yellow-400 to-yellow-500 grid place-items-center shadow-lg shadow-yellow-500/20">
              <span class="text-xl font-black text-slate-900">⚖️</span>
            </div>
            <div>
              <h1 class="text-3xl font-extrabold text-white tracking-tight">SysJuri</h1>
              <p class="text-yellow-300/90 text-sm font-semibold">Gestion Juridique Avancée</p>
            </div>
          </div>

          <div class="mt-12 space-y-5">
            <div class="rounded-3xl border border-white/10 bg-white/5 backdrop-blur px-6 py-5">
              <div class="flex items-start gap-4">
                <div class="w-10 h-10 rounded-2xl bg-yellow-400/15 grid place-items-center text-lg">📋</div>
                <div>
                  <p class="text-white font-extrabold">Dossiers centralisés</p>
                  <p class="text-blue-200/90 text-sm mt-1">Accédez à tous vos dossiers clients dans un espace sécurisé.</p>
                </div>
              </div>
            </div>

            <div class="rounded-3xl border border-white/10 bg-white/5 backdrop-blur px-6 py-5">
              <div class="flex items-start gap-4">
                <div class="w-10 h-10 rounded-2xl bg-yellow-400/15 grid place-items-center text-lg">⏱️</div>
                <div>
                  <p class="text-white font-extrabold">Suivi intelligent</p>
                  <p class="text-blue-200/90 text-sm mt-1">Alertes automatiques : audiences, délais et tâches.</p>
                </div>
              </div>
            </div>

            <div class="rounded-3xl border border-white/10 bg-white/5 backdrop-blur px-6 py-5">
              <div class="flex items-start gap-4">
                <div class="w-10 h-10 rounded-2xl bg-yellow-400/15 grid place-items-center text-lg">🔐</div>
                <div>
                  <p class="text-white font-extrabold">Sécurité renforcée</p>
                  <p class="text-blue-200/90 text-sm mt-1">JWT + reCAPTCHA + bonnes pratiques de sécurité.</p>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-auto pt-10 flex items-center justify-between">
            <div>
              <p class="text-blue-200 text-sm">Créé par des professionnels du droit</p>
              <p class="text-yellow-300 font-semibold">Pour des professionnels du droit</p>
            </div>

            <button
              type="button"
              (click)="goToSignup()"
              class="inline-flex items-center gap-2 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 px-5 py-3 text-white font-bold transition"
            >
              S’inscrire maintenant
              <span class="opacity-90">→</span>
            </button>
          </div>
        </div>
      </section>

      <!-- RIGHT (form) -->
      <section class="w-full lg:w-1/2 flex flex-col">
        <div class="lg:hidden px-6 py-5 bg-white border-b border-slate-200 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl bg-gradient-to-br from-yellow-400 to-yellow-500 grid place-items-center">
              <span class="font-black text-slate-900">⚖️</span>
            </div>
            <div>
              <div class="font-extrabold text-slate-900 leading-none">SysJuri</div>
              <div class="text-xs text-slate-500 mt-1">Gestion Juridique</div>
            </div>
          </div>

          <button type="button" (click)="goToSignup()"
            class="rounded-xl bg-slate-900 text-white px-4 py-2 text-sm font-bold hover:bg-black transition">
            S’inscrire
          </button>
        </div>

        <div class="flex-1 flex items-center justify-center p-6 sm:p-10">
          <div class="w-full max-w-md">
            <div class="mb-8">
              <h2 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                Connexion
              </h2>
              <p class="text-slate-600 mt-2">
                Accédez à votre espace SysJuri en toute sécurité
              </p>
            </div>

            <form (ngSubmit)="onSubmit($event)" class="space-y-5" novalidate>
              <div>
                <label class="block text-sm font-semibold text-slate-800 mb-2">Adresse Email</label>
                <div class="relative">
                  <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">📧</span>
                  <input [(ngModel)]="email" name="email" type="email" autocomplete="email"
                    class="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 bg-white
                           focus:outline-none focus:ring-4 focus:ring-yellow-200 focus:border-yellow-400 transition"
                    required />
                </div>
              </div>

              <div>
                <label class="block text-sm font-semibold text-slate-800 mb-2">Mot de passe</label>
                <div class="relative">
                  <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔐</span>
                  <input [(ngModel)]="password" name="password" type="password" autocomplete="current-password"
                    class="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 bg-white
                           focus:outline-none focus:ring-4 focus:ring-yellow-200 focus:border-yellow-400 transition"
                    required />
                </div>

                <!-- ✅ AJOUT : mot de passe oublié -->
                <div class="mt-2 text-right">
                  <a
                    routerLink="/forgot-password"
                    class="text-sm font-semibold text-blue-700 hover:text-blue-900 hover:underline">
                    Mot de passe oublié ?
                  </a>
                </div>
              </div>

              <!-- ✅ Zone captcha gardée (même design), mais v3 est automatique -->
              <div class="rounded-2xl border border-slate-200 bg-white p-4">
                <p class="text-xs text-slate-500 font-semibold">
                  ✅ Vérification anti-robot automatique (reCAPTCHA v3)
                </p>
                <p *ngIf="captchaError" class="text-xs text-rose-600 mt-2 font-semibold">
                  Vérification anti-robot échouée. Réessayez.
                </p>
              </div>

              <div *ngIf="error" class="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700">
                <div class="font-extrabold text-sm">Erreur</div>
                <div class="text-sm mt-1">{{ error }}</div>
              </div>

              <button type="submit" [disabled]="isLoading"
                class="w-full rounded-2xl bg-gradient-to-r from-yellow-400 to-yellow-500
                       hover:from-yellow-500 hover:to-yellow-600
                       disabled:opacity-50 disabled:cursor-not-allowed
                       text-slate-900 font-extrabold py-3.5 transition shadow-md hover:shadow-lg">
                {{ isLoading ? '⏳ Connexion...' : 'Se connecter' }}
              </button>

              <div class="pt-6 border-t border-slate-200 text-center text-sm text-slate-600">
                Pas encore de compte ?
                <button type="button" (click)="goToSignup()"
                  class="text-yellow-600 hover:text-yellow-700 font-extrabold">
                  S’inscrire maintenant
                </button>
              </div>

              <p class="text-center text-xs text-slate-400">© 2026 SysJuri</p>
            </form>
          </div>
        </div>
      </section>

    </div>
  `
})
export class LoginComponent {
  email = '';
  password = '';
  error = '';
  isLoading = false;
  captchaError = false;

  constructor(private auth: AuthService, private router: Router) {}

  goToSignup() {
    this.router.navigateByUrl('/signup');
  }

  private async getV3Token(action: string): Promise<string> {
    if (typeof grecaptcha === 'undefined' || !grecaptcha.execute) {
      throw new Error('grecaptcha not loaded');
    }
    return await grecaptcha.execute(environment.recaptchaSiteKey, { action });
  }

  async onSubmit(ev?: Event) {
    ev?.preventDefault();
    ev?.stopPropagation();

    if (this.isLoading) return;

    this.error = '';
    this.captchaError = false;
    this.isLoading = true;

    try {
      const recaptchaToken = await this.getV3Token('login');

      this.auth.login(this.email, this.password, recaptchaToken).subscribe({
        next: () => {
          this.isLoading = false;

          // ⚠️ Comme fetchMe() est async dans AuthService.login(), petit délai pour éviter rôle non chargé
          setTimeout(() => {
            if (this.auth.hasRole('ADMIN')) this.router.navigateByUrl('/admin/users');
            else this.router.navigateByUrl('/dashboard');
          }, 150);
        },
        error: (err) => {
          this.isLoading = false;
          this.error = err?.error?.message || err?.message || 'Erreur de connexion.';
          this.captchaError = true;
        }
      });

    } catch {
      this.isLoading = false;
      this.error = 'reCAPTCHA v3 indisponible. Vérifiez le script v3 dans index.html et la site key.';
      this.captchaError = true;
    }
  }
}