import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  standalone: true,
  imports: [CommonModule],
  selector: 'app-home',
  template: `
    <div class="bg-gray-50 min-h-screen">
      <!-- Navigation Header -->
      <nav class="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div class="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-gradient-to-br from-blue-900 to-blue-950 rounded-lg flex items-center justify-center">
              <span class="text-xl font-bold text-yellow-400">⚖️</span>
            </div>
            <h1 class="text-2xl font-bold text-blue-900 tracking-tight">SysJuri</h1>
          </div>

          <div class="hidden md:flex space-x-8 items-center">
            <button (click)="scrollToSection('features')" class="text-blue-900 hover:text-yellow-500 font-medium transition">
              Fonctionnalités
            </button>
            <button (click)="scrollToSection('contact')" class="text-blue-900 hover:text-yellow-500 font-medium transition">
              Contact
            </button>
            <button (click)="scrollToSection('about')" class="text-blue-900 hover:text-yellow-500 font-medium transition">
              À propos
            </button>

            <button
              (click)="goToLogin()"
              class="px-6 py-2 text-blue-900 hover:text-yellow-500 font-medium transition border-b-2 border-transparent hover:border-yellow-500"
            >
              Se connecter
            </button>

            <button
              (click)="goToSignup()"
              class="px-6 py-2.5 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-blue-900 font-bold rounded-lg transition shadow-md hover:shadow-lg"
            >
              Créer un compte
            </button>
          </div>
        </div>
      </nav>

      <!-- Hero -->
      <section class="relative bg-gradient-to-br from-blue-900 via-blue-800 to-blue-950 text-white overflow-hidden">
        <div class="absolute inset-0 opacity-10">
          <div class="absolute top-0 left-1/4 w-96 h-96 bg-yellow-400 rounded-full blur-3xl"></div>
          <div class="absolute bottom-0 right-1/4 w-96 h-96 bg-yellow-300 rounded-full blur-3xl"></div>
        </div>

        <div class="relative max-w-7xl mx-auto px-6 py-24 lg:py-32">
          <div class="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div class="inline-block px-4 py-2 bg-yellow-400 bg-opacity-20 border border-yellow-300 text-yellow-300 rounded-full text-sm font-semibold mb-6">
                ⚖️ Plateforme Leader en Gestion Juridique
              </div>

              <h1 class="text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                Gérez votre cabinet
                <span class="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-200">
                  avec excellence
                </span>
              </h1>

              <p class="text-xl text-blue-100 mb-8 leading-relaxed">
                SysJuri est la solution complète pour les cabinets juridiques modernes.
                Centralisez vos dossiers, audiences, documents et communications clients
                en toute sécurité et efficacité maximale.
              </p>

              <div class="space-y-4 mb-10">
                <div class="flex items-start space-x-3">
                  <div class="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span class="text-blue-900 font-bold text-sm">✓</span>
                  </div>
                  <div>
                    <h3 class="font-semibold text-white mb-1">Gestion Complète des Dossiers</h3>
                    <p class="text-blue-200">Centralisez tous vos dossiers clients avec accès rapide et sécurisé</p>
                  </div>
                </div>

                <div class="flex items-start space-x-3">
                  <div class="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span class="text-blue-900 font-bold text-sm">✓</span>
                  </div>
                  <div>
                    <h3 class="font-semibold text-white mb-1">Suivi des Audiences & Délais</h3>
                    <p class="text-blue-200">Alertes automatiques pour ne jamais manquer une date importante</p>
                  </div>
                </div>

                <div class="flex items-start space-x-3">
                  <div class="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span class="text-blue-900 font-bold text-sm">✓</span>
                  </div>
                  <div>
                    <h3 class="font-semibold text-white mb-1">Sécurité Juridique Maximale</h3>
                    <p class="text-blue-200">Authentification JWT, chiffrement et conformité stricte</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Right visual (simple) -->
            <div class="hidden lg:flex justify-center">
              <div class="relative w-full h-96">
                <div class="relative bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-2xl opacity-20 transform -rotate-3 absolute inset-0"></div>
                <div class="relative bg-white bg-opacity-10 backdrop-blur-xl rounded-2xl p-8 border border-white border-opacity-20 shadow-2xl flex items-center justify-center h-full overflow-hidden">
                  <svg viewBox="0 0 320 400" class="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <linearGradient id="skin" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stop-color="#e2b98a"></stop>
                        <stop offset="100%" stop-color="#b98a5a"></stop>
                      </linearGradient>
                      <linearGradient id="hair" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stop-color="#3a2312"></stop>
                        <stop offset="100%" stop-color="#1a1108"></stop>
                      </linearGradient>
                      <linearGradient id="robe" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="#181a20"></stop>
                        <stop offset="100%" stop-color="#23263a"></stop>
                      </linearGradient>
                    </defs>

                    <ellipse cx="160" cy="380" rx="90" ry="18" fill="#000" opacity="0.10"></ellipse>
                    <path d="M 90 170 L 70 320 Q 160 350 250 320 L 230 170 Z"
                          fill="url(#robe)" stroke="#fbbf24" stroke-width="2"></path>
                    <rect x="130" y="170" width="60" height="22" fill="white" rx="8"
                          stroke="#e0e0e0" stroke-width="1"></rect>
                    <circle cx="160" cy="185" r="7" fill="#fbbf24" stroke="#d4a520" stroke-width="1"></circle>
                    <ellipse cx="160" cy="120" rx="38" ry="44"
                             fill="url(#skin)" stroke="#a97a6a" stroke-width="2"></ellipse>
                    <ellipse cx="160" cy="80" rx="45" ry="32" fill="url(#hair)"></ellipse>
                    <ellipse cx="160" cy="60" rx="18" ry="12" fill="#1a1108" opacity="0.7"></ellipse>
                    <ellipse cx="120" cy="120" rx="7" ry="12" fill="url(#skin)"></ellipse>
                    <ellipse cx="200" cy="120" rx="7" ry="12" fill="url(#skin)"></ellipse>

                    <ellipse cx="145" cy="120" rx="7" ry="10" fill="white"></ellipse>
                    <ellipse cx="175" cy="120" rx="7" ry="10" fill="white"></ellipse>
                    <ellipse cx="145" cy="122" rx="3" ry="4" fill="#3a3a3a"></ellipse>
                    <ellipse cx="175" cy="122" rx="3" ry="4" fill="#3a3a3a"></ellipse>

                    <path d="M 138 110 Q 145 108 152 110" stroke="#1a1108" stroke-width="2" fill="none"></path>
                    <path d="M 168 110 Q 175 108 182 110" stroke="#1a1108" stroke-width="2" fill="none"></path>

                    <ellipse cx="160" cy="132" rx="4" ry="7" fill="#b98a5a"></ellipse>
                    <path d="M 148 145 Q 160 150 172 145" stroke="#a97a6a" stroke-width="2" fill="none"></path>

                    <ellipse cx="160" cy="158" rx="8" ry="3" fill="#b98a5a" opacity="0.5"></ellipse>
                    <ellipse cx="120" cy="320" rx="13" ry="10" fill="url(#skin)" stroke="#a97a6a" stroke-width="1"></ellipse>
                    <ellipse cx="200" cy="320" rx="13" ry="10" fill="url(#skin)" stroke="#a97a6a" stroke-width="1"></ellipse>

                    <rect x="135" y="340" width="50" height="18" fill="#23263a" rx="4" stroke="#fbbf24" stroke-width="1"></rect>
                    <rect x="145" y="344" width="30" height="10" fill="#fff" rx="2"></rect>

                    <g>
                      <circle cx="270" cy="360" r="18" fill="none" stroke="#fbbf24" stroke-width="2"></circle>
                      <circle cx="270" cy="360" r="15" fill="none" stroke="#fbbf24" stroke-width="1"></circle>
                      <text x="270" y="366" text-anchor="middle" font-size="16" fill="#fbbf24" font-weight="bold">⚖️</text>
                    </g>
                  </svg>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      <!-- Features -->
      <section id="features" class="py-20 px-6">
        <div class="max-w-7xl mx-auto">
          <div class="text-center mb-16">
            <h2 class="text-4xl lg:text-5xl font-bold text-blue-900 mb-4">
              Fonctionnalités Essentielles
            </h2>
            <p class="text-xl text-gray-600 max-w-2xl mx-auto">
              Tout ce qu'il vous faut pour gérer un cabinet juridique moderne et performant
            </p>
          </div>

          <div class="grid md:grid-cols-3 gap-8">
            <div class="group bg-white rounded-xl p-8 border border-gray-200 hover:border-blue-900 transition shadow-sm hover:shadow-lg hover:shadow-blue-900/10">
              <div class="w-14 h-14 bg-gradient-to-br from-yellow-100 to-yellow-50 rounded-lg flex items-center justify-center mb-4 group-hover:from-yellow-400 group-hover:to-yellow-500 group-hover:text-white transition text-2xl">
                📋
              </div>
              <h3 class="text-xl font-bold text-blue-900 mb-3">Gestion des Dossiers</h3>
              <p class="text-gray-600 leading-relaxed">
                Organisez vos dossiers juridiques avec tags, catégories et recherche avancée.
              </p>
            </div>

            <div class="group bg-white rounded-xl p-8 border border-gray-200 hover:border-blue-900 transition shadow-sm hover:shadow-lg hover:shadow-blue-900/10">
              <div class="w-14 h-14 bg-gradient-to-br from-yellow-100 to-yellow-50 rounded-lg flex items-center justify-center mb-4 group-hover:from-yellow-400 group-hover:to-yellow-500 group-hover:text-white transition text-2xl">
                📅
              </div>
              <h3 class="text-xl font-bold text-blue-900 mb-3">Calendrier Juridique</h3>
              <p class="text-gray-600 leading-relaxed">
                Planifiez audiences et délais procéduraux avec alertes intelligentes.
              </p>
            </div>

            <div class="group bg-white rounded-xl p-8 border border-gray-200 hover:border-blue-900 transition shadow-sm hover:shadow-lg hover:shadow-blue-900/10">
              <div class="w-14 h-14 bg-gradient-to-br from-yellow-100 to-yellow-50 rounded-lg flex items-center justify-center mb-4 group-hover:from-yellow-400 group-hover:to-yellow-500 group-hover:text-white transition text-2xl">
                🔐
              </div>
              <h3 class="text-xl font-bold text-blue-900 mb-3">Sécurité Renforcée</h3>
              <p class="text-gray-600 leading-relaxed">
                JWT, RBAC, audit log, et protection stricte des données.
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- ✅ ABOUT (retourné dans Home) -->
      <section id="about" class="py-20 px-6 bg-white">
        <div class="max-w-4xl mx-auto">
          <div class="text-center mb-12">
            <h2 class="text-4xl font-bold text-blue-900 mb-4">À propos de SysJuri</h2>
            <p class="text-lg text-gray-600">
              Conçue par des experts du secteur juridique pour les professionnels du droit
            </p>
          </div>

          <div class="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <p class="text-gray-700 mb-4 leading-relaxed">
                SysJuri est née de la conviction que les cabinets juridiques méritent des outils modernes,
                sécurisés et adaptés à leurs besoins réels.
              </p>
              <p class="text-gray-700 mb-4 leading-relaxed">
                Nous comprenons les défis : gestion complexe des dossiers, respect de délais critiques,
                confidentialité absolue, et conformité stricte.
              </p>
              <p class="text-gray-700 leading-relaxed">
                SysJuri offre une solution complète, intuitive et hautement sécurisée pour vous permettre
                de vous concentrer sur l’essentiel : défendre vos clients.
              </p>
            </div>

            <div class="bg-gradient-to-br from-blue-50 to-yellow-50 rounded-xl p-8 border border-gray-200">
              <ul class="space-y-4">
                <li class="flex items-start space-x-3">
                  <div class="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span class="text-blue-900 font-bold text-sm">✓</span>
                  </div>
                  <div>
                    <h4 class="font-bold text-blue-900">Infrastructure Sécurisée</h4>
                    <p class="text-gray-600 text-sm">Conformité RGPD & bonnes pratiques</p>
                  </div>
                </li>

                <li class="flex items-start space-x-3">
                  <div class="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span class="text-blue-900 font-bold text-sm">✓</span>
                  </div>
                  <div>
                    <h4 class="font-bold text-blue-900">Audit & Traçabilité</h4>
                    <p class="text-gray-600 text-sm">Journalisation des actions sensibles</p>
                  </div>
                </li>

                <li class="flex items-start space-x-3">
                  <div class="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span class="text-blue-900 font-bold text-sm">✓</span>
                  </div>
                  <div>
                    <h4 class="font-bold text-blue-900">Mises à Jour Régulières</h4>
                    <p class="text-gray-600 text-sm">Améliorations continues</p>
                  </div>
                </li>
              </ul>
            </div>

          </div>
        </div>
      </section>

      <!-- ✅ CONTACT (retourné dans Home) -->
      <section id="contact" class="py-20 px-6 bg-gray-50">
        <div class="max-w-4xl mx-auto">
          <div class="text-center mb-12">
            <h2 class="text-4xl font-bold text-blue-900 mb-4">Nous Contacter</h2>
            <p class="text-lg text-gray-600">
              Besoin d'informations ? Notre équipe est là pour vous aider.
            </p>
          </div>

          <div class="grid md:grid-cols-3 gap-8">
            <div class="bg-white rounded-lg p-6 border border-gray-200 text-center hover:shadow-lg transition">
              <div class="text-4xl mb-4">📧</div>
              <h3 class="font-bold text-blue-900 mb-2">Email</h3>
              <p class="text-gray-600 mb-4">Contactez-nous par email</p>
              <a href="mailto:support&#64;sysjuri.com" class="text-yellow-500 hover:text-yellow-600 font-semibold transition">
                support&#64;sysjuri.com
              </a>
            </div>

            <div class="bg-white rounded-lg p-6 border border-gray-200 text-center hover:shadow-lg transition">
              <div class="text-4xl mb-4">📞</div>
              <h3 class="font-bold text-blue-900 mb-2">Téléphone</h3>
              <p class="text-gray-600 mb-4">Appelez notre équipe</p>
              <a href="tel:+21625123456" class="text-yellow-500 hover:text-yellow-600 font-semibold transition">
                +216 25 123 456
              </a>
            </div>

            <div class="bg-white rounded-lg p-6 border border-gray-200 text-center hover:shadow-lg transition">
              <div class="text-4xl mb-4">📍</div>
              <h3 class="font-bold text-blue-900 mb-2">Adresse</h3>
              <p class="text-gray-600 text-sm">Tunis, Tunisie</p>
            </div>
          </div>

          <div class="mt-12 bg-white rounded-lg p-8 border border-gray-200">
            <h3 class="text-xl font-bold text-blue-900 mb-6">Formulaire de Contact</h3>
            <form class="space-y-4">
              <div class="grid md:grid-cols-2 gap-4">
                <input type="text" placeholder="Votre nom"
                       class="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"/>
                <input type="email" placeholder="Votre email"
                       class="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"/>
              </div>

              <input type="text" placeholder="Sujet"
                     class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"/>

              <textarea placeholder="Message..."
                        class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 h-32"></textarea>

              <button type="submit"
                      class="w-full bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-blue-900 font-bold py-3 rounded-lg transition shadow-md hover:shadow-lg">
                Envoyer le message
              </button>
            </form>
          </div>
        </div>
      </section>

      <!-- Footer -->
      <footer class="bg-blue-950 border-t border-gray-800 py-12 px-6">
        <div class="max-w-7xl mx-auto">
          <div class="border-t border-blue-800 pt-8 text-center text-blue-300 text-sm">
            <p>© 2026 SysJuri. Tous droits réservés. | Système sécurisé de gestion juridique</p>
          </div>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class HomeComponent {
  constructor(private router: Router) {}

  goToLogin() {
    this.router.navigateByUrl('/login');
  }

  goToSignup() {
    this.router.navigateByUrl('/signup');
  }

  scrollToSection(sectionId: string) {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
