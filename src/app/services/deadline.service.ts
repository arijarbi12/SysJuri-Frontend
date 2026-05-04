import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ProceduralDeadline } from '../models/deadline.model';

@Injectable({
  providedIn: 'root'
})
export class DeadlineService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/deadlines`;

  create(payload: ProceduralDeadline): Observable<ProceduralDeadline> {
    return this.http.post<ProceduralDeadline>(this.api, payload);
  }

  getToday(): Observable<ProceduralDeadline[]> {
    return this.http.get<ProceduralDeadline[]>(`${this.api}/today`);
  }

  getWeek(): Observable<ProceduralDeadline[]> {
    return this.http.get<ProceduralDeadline[]>(`${this.api}/week`);
  }

  getOverdue(): Observable<ProceduralDeadline[]> {
    return this.http.get<ProceduralDeadline[]>(`${this.api}/overdue`);
  }
}