import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ClientNotification } from '../models/client-notification.model';

@Injectable({
  providedIn: 'root'
})
export class ClientNotificationService {
  private readonly apiUrl = 'http://localhost:8080/api/client-notifications';

  constructor(private http: HttpClient) {}

  send(data: ClientNotification): Observable<ClientNotification> {
    return this.http.post<ClientNotification>(`${this.apiUrl}/send`, data);
  }

  getHistory(dossierId: number): Observable<ClientNotification[]> {
    return this.http.get<ClientNotification[]>(`${this.apiUrl}/history/${dossierId}`);
  }
}