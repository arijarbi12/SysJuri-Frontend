import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AgendaEvent } from '../models/agenda.model';

@Injectable({
  providedIn: 'root'
})
export class AgendaService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/agenda`;

  create(payload: AgendaEvent): Observable<AgendaEvent> {
    return this.http.post<AgendaEvent>(this.api, payload);
  }

  getToday(): Observable<AgendaEvent[]> {
    return this.http.get<AgendaEvent[]>(`${this.api}/today`);
  }

  getWeek(): Observable<AgendaEvent[]> {
    return this.http.get<AgendaEvent[]>(`${this.api}/week`);
  }
}