import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Page d'accès refusé
 */
@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div class="text-center">
        <h1 class="text-4xl font-bold text-red-600 mb-2">403 - Accès Refusé</h1>
        <p class="text-gray-600 mb-6">Vous n'avez pas les permissions pour accéder à cette page.</p>
        <a 
          routerLink="/login" 
          class="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-6 py-3"
        >
          Retour à la connexion
        </a>
      </div>
    </div>
  `
})
export class ForbiddenComponent {}
