import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TaskDashboardService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}`;

  getDashboard(): Observable<any> {
    return this.http.get<any>(`${this.api}/task-dashboard`);
  }

  markReminderAsRead(reminderId: number): Observable<any> {
    return this.http.patch<any>(`${this.api}/reminders/${reminderId}/read`, {});
  }
}