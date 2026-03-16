import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LayoutComponent } from '../components/layout.component';


/**
 * Page Dashboard - Vue d'ensemble du système
 */
@Component({
  standalone: true,
  imports: [CommonModule, LayoutComponent],
  selector: 'app-dashboard',
  template: `
    <app-layout>
      <div class="space-y-8">
        <!-- Header -->
        <div>
          <h1 class="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p class="text-gray-600">Vue d'ensemble de votre système juridique</p>
        </div>

        <!-- Stats Cards -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div class="bg-white rounded-xl shadow p-6 border-t-4 border-blue-500">
            <div class="flex justify-between items-start">
              <div>
                <p class="text-gray-600 text-sm">Total Dossiers</p>
                <p class="text-3xl font-bold text-gray-900 mt-2">147</p>
              </div>
              <span class="text-3xl">📋</span>
            </div>
            <p class="text-xs text-green-600 mt-4">+12% cette semaine</p>
          </div>

          <div class="bg-white rounded-xl shadow p-6 border-t-4 border-green-500">
            <div class="flex justify-between items-start">
              <div>
                <p class="text-gray-600 text-sm">Dossiers Actifs</p>
                <p class="text-3xl font-bold text-gray-900 mt-2">89</p>
              </div>
              <span class="text-3xl">✓</span>
            </div>
            <p class="text-xs text-green-600 mt-4">En cours de traitement</p>
          </div>

          <div class="bg-white rounded-xl shadow p-6 border-t-4 border-yellow-500">
            <div class="flex justify-between items-start">
              <div>
                <p class="text-gray-600 text-sm">Documents</p>
                <p class="text-3xl font-bold text-gray-900 mt-2">523</p>
              </div>
              <span class="text-3xl">📄</span>
            </div>
            <p class="text-xs text-green-600 mt-4">+45 cette semaine</p>
          </div>

          <div class="bg-white rounded-xl shadow p-6 border-t-4 border-red-500">
            <div class="flex justify-between items-start">
              <div>
                <p class="text-gray-600 text-sm">Utilisateurs</p>
                <p class="text-3xl font-bold text-gray-900 mt-2">12</p>
              </div>
              <span class="text-3xl">👥</span>
            </div>
            <p class="text-xs text-green-600 mt-4">Actifs au système</p>
          </div>
        </div>

        <!-- Activity Table -->
        <div class="bg-white rounded-xl shadow overflow-hidden">
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 class="text-lg font-semibold text-gray-900">Activité Récente</h2>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead class="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th class="px-6 py-3 text-left text-sm font-semibold text-gray-700">Action</th>
                  <th class="px-6 py-3 text-left text-sm font-semibold text-gray-700">Utilisateur</th>
                  <th class="px-6 py-3 text-left text-sm font-semibold text-gray-700">Dossier</th>
                  <th class="px-6 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
                  <th class="px-6 py-3 text-left text-sm font-semibold text-gray-700">Statut</th>
                </tr>
              </thead>
              <tbody>
                <tr class="border-b border-gray-200 hover:bg-gray-50">
                  <td class="px-6 py-4 text-sm">📝 Création</td>
                  <td class="px-6 py-4 text-sm text-gray-900">Arij Arbi</td>
                  <td class="px-6 py-4 text-sm text-blue-600">Contrat #2025-001</td>
                  <td class="px-6 py-4 text-sm text-gray-600">14 fév 2025</td>
                  <td class="px-6 py-4"><span class="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">✓</span></td>
                </tr>
                <tr class="border-b border-gray-200 hover:bg-gray-50">
                  <td class="px-6 py-4 text-sm">📑 Modification</td>
                  <td class="px-6 py-4 text-sm text-gray-900">Adib Arbi</td>
                  <td class="px-6 py-4 text-sm text-blue-600">Accord #2025-045</td>
                  <td class="px-6 py-4 text-sm text-gray-600">13 fév 2025</td>
                  <td class="px-6 py-4"><span class="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">En cours</span></td>
                </tr>
                <tr class="hover:bg-gray-50">
                  <td class="px-6 py-4 text-sm">🔒 Archivage</td>
                  <td class="px-6 py-4 text-sm text-gray-900">Hasna bhs</td>
                  <td class="px-6 py-4 text-sm text-blue-600">Contrat #2024-789</td>
                  <td class="px-6 py-4 text-sm text-gray-600">12 fév 2025</td>
                  <td class="px-6 py-4"><span class="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-semibold">Archivé</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </app-layout>
  `
})
export class DashboardComponent {}
