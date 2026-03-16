import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

/**
 * Composant de gestion du mode maintenance
 */
@Component({
  standalone: true,
  selector: 'app-admin-maintenance',
  template: `
    <div class="max-w-4xl mx-auto p-6">
      <h1 class="text-2xl font-bold mb-4">Mode Maintenance</h1>

      <div class="bg-white rounded-2xl shadow p-5 flex items-center justify-between">
        <div>
          <p class="font-semibold">État</p>
          <p class="text-gray-600">
            Quand activé, seuls les ADMIN accèdent au système.
          </p>
        </div>

        <button
          (click)="toggle()"
          class="rounded-xl px-4 py-2 font-semibold text-white"
          [class.bg-green-600]="!enabled"
          [class.bg-red-600]="enabled"
        >
          {{ enabled ? 'Désactiver' : 'Activer' }}
        </button>
      </div>
    </div>
  `
})
export class AdminMaintenanceComponent implements OnInit {
  enabled = false;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.http
      .get<any>(`${environment.apiUrl}/admin/maintenance`)
      .subscribe((r) => (this.enabled = r.enabled));
  }

  toggle() {
    const next = !this.enabled;
    this.http
      .post<any>(
        `${environment.apiUrl}/admin/maintenance?enabled=${next}`,
        {}
      )
      .subscribe((r) => (this.enabled = r.enabled));
  }
}
