import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

declare const grecaptcha: any;

type SexeType = 'HOMME' | 'FEMME' | 'AUTRE' | '';
type SignupRole = 'AVOCAT' | 'ASSISTANTE_BUREAU' | 'ASSISTANTE_TRIBUNAL';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  selector: 'app-signup',
  template: `
    <div class="min-h-screen bg-slate-50 flex flex-col lg:flex-row">

      <!-- LEFT (modern hero) -->
      <section class="relative hidden lg:flex lg:w-1/2 overflow-hidden">
        <div class="absolute inset-0 bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950"></div>
        <div class="absolute -top-24 -left-24 w-[420px] h-[420px] bg-yellow-400/20 rounded-full blur-3xl"></div>
        <div class="absolute -bottom-32 -right-32 w-[520px] h-[520px] bg-sky-400/20 rounded-full blur-3xl"></div>

        <div class="absolute inset-0 opacity-[0.08]">
          <div class="absolute inset-0"
               style="background-image: radial-gradient(circle at 1px 1px, white 1px, transparent 0);
                      background-size: 22px 22px;">
          </div>
        </div>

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

          <div class="mt-10">
            <h2 class="text-white text-4xl font-extrabold tracking-tight leading-tight">
              Créez votre espace<br/>professionnel .
            </h2>
            <p class="text-blue-200/90 mt-4 max-w-lg">
              Centralisez dossiers, documents et suivi. Accès sécurisé, pensé pour les professionnels du droit.
            </p>
          </div>

          <div class="mt-10 space-y-4">
            <div class="rounded-3xl border border-white/10 bg-white/5 backdrop-blur px-6 py-5">
              <div class="flex items-start gap-4">
                <div class="w-10 h-10 rounded-2xl bg-yellow-400/15 grid place-items-center text-lg">📋</div>
                <div>
                  <p class="text-white font-extrabold">Dossiers centralisés</p>
                  <p class="text-blue-200/90 text-sm mt-1">Tous vos dossiers dans un espace unique et sécurisé.</p>
                </div>
              </div>
            </div>

            <div class="rounded-3xl border border-white/10 bg-white/5 backdrop-blur px-6 py-5">
              <div class="flex items-start gap-4">
                <div class="w-10 h-10 rounded-2xl bg-yellow-400/15 grid place-items-center text-lg">⏱️</div>
                <div>
                  <p class="text-white font-extrabold">Suivi intelligent</p>
                  <p class="text-blue-200/90 text-sm mt-1">Alertes audiences, délais, actions et tâches.</p>
                </div>
              </div>
            </div>

            <div class="rounded-3xl border border-white/10 bg-white/5 backdrop-blur px-6 py-5">
              <div class="flex items-start gap-4">
                <div class="w-10 h-10 rounded-2xl bg-yellow-400/15 grid place-items-center text-lg">🔐</div>
                <div>
                  <p class="text-white font-extrabold">Sécurité renforcée</p>
                  <p class="text-blue-200/90 text-sm mt-1">JWT + reCAPTCHA + bonnes pratiques.</p>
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
              (click)="goToLogin()"
              class="inline-flex items-center gap-2 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 px-5 py-3 text-white font-bold transition"
            >
              Déjà un compte ?
              <span class="opacity-90">Se connecter →</span>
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
              <div class="text-xs text-slate-500 mt-1">Créer un compte</div>
            </div>
          </div>

          <button
            type="button"
            (click)="goToLogin()"
            class="rounded-xl bg-slate-900 text-white px-4 py-2 text-sm font-bold hover:bg-black transition"
          >
            Se connecter
          </button>
        </div>

        <div class="flex-1 flex flex-col items-center justify-start p-6 sm:p-10 overflow-y-auto">
          <div class="w-full max-w-md">

            <div class="mb-8">
              <h2 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                Créer un compte
              </h2>
              <p class="text-slate-600 mt-2">Rejoignez SysJuri en quelques minutes</p>
            </div>

            <form #f="ngForm" (ngSubmit)="submit(f)" class="space-y-4" novalidate>

              <!-- Photo -->
              <div class="rounded-2xl border border-slate-200 bg-white p-4">
                <label class="block text-sm font-extrabold text-slate-800 mb-2">
                  🖼️ Photo de profil <span class="text-slate-500 font-semibold">(optionnelle)</span>
                </label>

                <div class="flex items-center gap-3">
                  <div class="w-12 h-12 rounded-full border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center">
                    <img *ngIf="photoPreview" [src]="photoPreview" class="w-full h-full object-cover" alt="preview">
                    <span *ngIf="!photoPreview" class="text-slate-400 text-xl">👤</span>
                  </div>

                  <input type="file" accept="image/*" (change)="onPhotoChange($event)"
                    class="block w-full text-sm text-slate-600
                           file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0
                           file:bg-slate-900 file:text-white hover:file:bg-black"/>
                </div>
                <p class="text-xs text-slate-500 mt-2">PNG/JPG/WebP, max 5MB</p>
              </div>

              <!-- Email -->
              <div>
                <label class="block text-sm font-extrabold text-slate-800 mb-2">📧 Adresse Email</label>
                <input [(ngModel)]="email" name="email" type="email"
                  class="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white text-sm
                         focus:outline-none focus:ring-4 focus:ring-yellow-200 focus:border-yellow-400 transition"
                  required email #emailCtrl="ngModel"/>
                <p *ngIf="showErr(f, emailCtrl)" class="text-xs text-rose-600 mt-1 font-semibold">
                  Email obligatoire et valide.
                </p>
              </div>

              <!-- Nom + Prénom -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-extrabold text-slate-800 mb-2">👤 Nom</label>
                  <input [(ngModel)]="nom" name="nom" type="text"
                    class="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white text-sm
                           focus:outline-none focus:ring-4 focus:ring-yellow-200 focus:border-yellow-400 transition"
                    required minlength="2" #nomCtrl="ngModel"/>
                  <p *ngIf="showErr(f, nomCtrl)" class="text-xs text-rose-600 mt-1 font-semibold">Nom obligatoire.</p>
                </div>

                <div>
                  <label class="block text-sm font-extrabold text-slate-800 mb-2">👤 Prénom</label>
                  <input [(ngModel)]="prenom" name="prenom" type="text"
                    class="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white text-sm
                           focus:outline-none focus:ring-4 focus:ring-yellow-200 focus:border-yellow-400 transition"
                    required minlength="2" #prenomCtrl="ngModel"/>
                  <p *ngIf="showErr(f, prenomCtrl)" class="text-xs text-rose-600 mt-1 font-semibold">Prénom obligatoire.</p>
                </div>
              </div>

              <!-- Rôle -->
              <div>
                <label class="block text-sm font-extrabold text-slate-800 mb-2">🧩 Rôle</label>
                <select [(ngModel)]="role" name="role"
                  class="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white text-sm
                         focus:outline-none focus:ring-4 focus:ring-yellow-200 focus:border-yellow-400 transition"
                  required #roleCtrl="ngModel">
                  <option value="">Sélectionnez un rôle</option>
                  <option value="AVOCAT">Avocat</option>
                  <option value="ASSISTANTE_BUREAU">Assistante Bureau</option>
                  <option value="ASSISTANTE_TRIBUNAL">Assistante Tribunal</option>
                </select>
                <p *ngIf="showErr(f, roleCtrl)" class="text-xs text-rose-600 mt-1 font-semibold">Rôle obligatoire.</p>
              </div>

              <!-- Sexe + Ville -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-extrabold text-slate-800 mb-2">👥 Sexe</label>
                  <select [(ngModel)]="sexe" name="sexe"
                    class="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white text-sm
                           focus:outline-none focus:ring-4 focus:ring-yellow-200 focus:border-yellow-400 transition"
                    required #sexeCtrl="ngModel">
                    <option value="">Sélectionnez</option>
                    <option value="HOMME">HOMME</option>
                    <option value="FEMME">FEMME</option>
                    <option value="AUTRE">AUTRE</option>
                  </select>
                  <p *ngIf="showErr(f, sexeCtrl)" class="text-xs text-rose-600 mt-1 font-semibold">Sexe obligatoire.</p>
                </div>

                <div>
                  <label class="block text-sm font-extrabold text-slate-800 mb-2">🏙️ Ville</label>
                  <input [(ngModel)]="ville" name="ville" type="text"
                    class="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white text-sm
                           focus:outline-none focus:ring-4 focus:ring-yellow-200 focus:border-yellow-400 transition"
                    required minlength="2" #villeCtrl="ngModel"/>
                  <p *ngIf="showErr(f, villeCtrl)" class="text-xs text-rose-600 mt-1 font-semibold">Ville obligatoire.</p>
                </div>
              </div>

              <!-- Tel + CIN -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-extrabold text-slate-800 mb-2">📞 Téléphone (optionnel)</label>
                  <input [(ngModel)]="tel" name="tel" type="text"
                    class="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white text-sm
                           focus:outline-none focus:ring-4 focus:ring-yellow-200 focus:border-yellow-400 transition"/>
                </div>

                <div>
                  <label class="block text-sm font-extrabold text-slate-800 mb-2">🪪 CIN (optionnel)</label>
                  <input [(ngModel)]="cin" name="cin" type="text" pattern="^\\d{8}$"
                    #cinCtrl="ngModel"
                    class="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white text-sm
                           focus:outline-none focus:ring-4 focus:ring-yellow-200 focus:border-yellow-400 transition"/>
                  <p *ngIf="(f.submitted || cinCtrl.touched) && cinCtrl.invalid" class="text-xs text-rose-600 mt-1 font-semibold">
                    CIN invalide (8 chiffres).
                  </p>
                </div>
              </div>

              <!-- Password -->
              <div>
                <label class="block text-sm font-extrabold text-slate-800 mb-2">🔐 Mot de passe</label>
                <input [(ngModel)]="password" name="password" type="password" minlength="8"
                  class="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white text-sm
                         focus:outline-none focus:ring-4 focus:ring-yellow-200 focus:border-yellow-400 transition"
                  required #passCtrl="ngModel"/>
                <p *ngIf="showErr(f, passCtrl)" class="text-xs text-rose-600 mt-1 font-semibold">
                  Mot de passe obligatoire (min 8).
                </p>
              </div>

              <!-- Confirm -->
              <div>
                <label class="block text-sm font-extrabold text-slate-800 mb-2">🔐 Confirmer le mot de passe</label>
                <input [(ngModel)]="confirmPassword" name="confirmPassword" type="password"
                  class="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white text-sm
                         focus:outline-none focus:ring-4 focus:ring-yellow-200 focus:border-yellow-400 transition"
                  required #confirmCtrl="ngModel"/>
                <p *ngIf="(f.submitted || confirmCtrl.touched) && confirmCtrl.invalid" class="text-xs text-rose-600 mt-1 font-semibold">
                  Confirmation obligatoire.
                </p>
                <p *ngIf="(f.submitted || confirmCtrl.touched) && !passwordsMatch()" class="text-xs text-rose-600 mt-1 font-semibold">
                  Les mots de passe ne correspondent pas.
                </p>
              </div>

              <!-- Specialité -->
              <div>
                <label class="block text-sm font-extrabold text-slate-800 mb-2">⚖️ Spécialité Juridique</label>
                <select [(ngModel)]="specialite" name="specialite"
                  class="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white text-sm
                         focus:outline-none focus:ring-4 focus:ring-yellow-200 focus:border-yellow-400 transition"
                  required #specCtrl="ngModel">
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
                <p *ngIf="showErr(f, specCtrl)" class="text-xs text-rose-600 mt-1 font-semibold">
                  Spécialité obligatoire.
                </p>
              </div>

              <!-- ✅ reCAPTCHA v3 UI (design inchangé) -->
              <div class="rounded-2xl border border-slate-200 bg-white p-4">
                <p class="text-xs text-slate-500 font-semibold">
                  ✅ Vérification anti-robot automatique (reCAPTCHA v3)
                </p>
                <p *ngIf="captchaError" class="text-xs text-rose-600 mt-2 font-semibold">
                  Vérification anti-robot échouée. Réessayez.
                </p>
              </div>

              <!-- Messages -->
              <div *ngIf="error" class="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700 text-sm">
                <p class="font-extrabold">❌ Erreur</p>
                <p class="mt-1">{{ error }}</p>
              </div>

              <div *ngIf="success" class="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-700 text-sm">
                <p class="font-extrabold">✅ Compte créé</p>
                <p class="mt-1">Redirection vers la connexion...</p>
              </div>

              <button type="submit" [disabled]="isLoading"
                class="w-full rounded-2xl bg-gradient-to-r from-yellow-400 to-yellow-500
                       hover:from-yellow-500 hover:to-yellow-600
                       disabled:opacity-50 disabled:cursor-not-allowed
                       text-slate-900 font-extrabold py-3.5 transition shadow-md hover:shadow-lg mt-2">
                {{ isLoading ? '⏳ Création en cours...' : '✨ Créer mon compte' }}
              </button>

              <div class="pt-6 border-t border-slate-200 text-center text-sm text-slate-600">
                Déjà un compte ?
                <button type="button" (click)="goToLogin()" class="text-yellow-600 hover:text-yellow-700 font-extrabold">
                  Se connecter
                </button>
              </div>

              <button type="button" (click)="goToHome()"
                class="w-full rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800
                       font-extrabold py-3 transition shadow-sm">
                ← Retour
              </button>

              <p class="text-center text-xs text-slate-400">© 2026 SysJuri</p>
            </form>
          </div>
        </div>
      </section>
    </div>
  `
})
export class SignupComponent {
  email = '';
  nom = '';
  prenom = '';
  role: SignupRole | '' = '';
  tel = '';
  cin = '';
  sexe: SexeType = '';
  ville = '';
  password = '';
  confirmPassword = '';
  specialite = '';

  photoFile: File | null = null;
  photoPreview: string | null = null;

  error = '';
  success = false;
  isLoading = false;

  captchaError = false;

  constructor(private http: HttpClient, private router: Router) {}

  private async getV3Token(action: string): Promise<string> {
    if (typeof grecaptcha === 'undefined' || !grecaptcha.execute) {
      throw new Error('grecaptcha not loaded');
    }
    return await grecaptcha.execute(environment.recaptchaSiteKey, { action });
  }

  goToHome() { this.router.navigateByUrl('/'); }
  goToLogin() { this.router.navigateByUrl('/login'); }

  showErr(form: NgForm, ctrl: any): boolean {
    return (form.submitted || ctrl.touched) && ctrl.invalid;
  }

  passwordsMatch(): boolean {
    return this.password === this.confirmPassword;
  }

  onPhotoChange(ev: Event) {
    const input = ev.target as HTMLInputElement | null;
    const file = input?.files?.[0] ?? null;

    this.photoFile = null;
    this.photoPreview = null;
    if (!file) return;

    if (!file.type.startsWith('image/')) { this.error = 'Veuillez choisir une image'; return; }
    if (file.size > 5 * 1024 * 1024) { this.error = 'Image trop grande (max 5MB)'; return; }

    this.photoFile = file;
    this.photoPreview = URL.createObjectURL(file);
  }

  async submit(f: NgForm) {
    this.error = '';
    this.success = false;
    this.captchaError = false;

    if (f.invalid || !this.passwordsMatch()) {
      Object.values(f.controls).forEach(c => c.markAsTouched());
      if (!this.passwordsMatch()) this.error = 'Les mots de passe ne correspondent pas';
      return;
    }

    const cin = this.cin.trim();
    if (cin && !/^\d{8}$/.test(cin)) {
      this.error = 'CIN invalide (8 chiffres)';
      return;
    }

    this.isLoading = true;

    try {
      const recaptchaToken = await this.getV3Token('register');

      const fd = new FormData();
      fd.append('email', this.email.trim());
      fd.append('nom', this.nom.trim());
      fd.append('prenom', this.prenom.trim());
      fd.append('password', this.password);
      fd.append('role', this.role);
      fd.append('specialite', this.specialite);
      fd.append('sexe', this.sexe);
      fd.append('ville', this.ville.trim());
      fd.append('recaptchaToken', recaptchaToken);

      const tel = this.tel.trim();
      if (tel) fd.append('tel', tel);
      if (cin) fd.append('cin', cin);
      if (this.photoFile) fd.append('photo', this.photoFile);

      this.http.post(`${environment.apiUrl}/auth/register`, fd).subscribe({
        next: () => {
          this.success = true;
          this.isLoading = false;
          setTimeout(() => this.router.navigateByUrl('/login'), 1200);
        },
        error: (e: any) => {
          this.isLoading = false;
          this.error = e?.error?.message || e?.error || 'Erreur inscription';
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