import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

/**
 * Type d'entrée audit
 */
type Audit = {
  id: number;
  atTime: string;
  actorEmail: string;
  action: string;
  httpMethod: string;
  path: string;
  details: string;
};

/**
 * Composant de consultation du log d'audit
 */
@Component({
  standalone: true,
  imports: [CommonModule],
  selector: 'app-admin-audit',
  template: `
    <div class="max-w-6xl mx-auto p-6">
      <h1 class="text-2xl font-bold mb-4">Audit Log</h1>

      <div class="bg-white rounded-2xl shadow overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 text-left">
            <tr>
              <th class="p-3">Date</th>
              <th class="p-3">Acteur</th>
              <th class="p-3">Action</th>
              <th class="p-3">Route</th>
              <th class="p-3">Détails</th>
            </tr>
          </thead>
          <tbody>
            <tr class="border-t" *ngFor="let a of logs">
              <td class="p-3">{{ a.atTime }}</td>
              <td class="p-3">{{ a.actorEmail }}</td>
              <td class="p-3 font-semibold">{{ a.action }}</td>
              <td class="p-3">{{ a.httpMethod }} {{ a.path }}</td>
              <td class="p-3 text-gray-700">{{ a.details }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class AdminAuditComponent implements OnInit {
  logs: Audit[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.http
      .get<Audit[]>(`${environment.apiUrl}/admin/audit`)
      .subscribe((r) => (this.logs = r));
  }
}
