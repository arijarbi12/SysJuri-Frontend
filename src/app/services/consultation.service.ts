import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Consultation } from '../models/consultation.model';

@Injectable({
  providedIn: 'root'
})
export class ConsultationService {
  private readonly apiUrl = 'http://localhost:8080/api/consultations';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Consultation[]> {
    return this.http.get<Consultation[]>(this.apiUrl);
  }

  create(data: Consultation): Observable<Consultation> {
    return this.http.post<Consultation>(this.apiUrl, data);
  }

  generateReceipt(id: number): Observable<Consultation> {
    return this.http.get<Consultation>(`${this.apiUrl}/${id}/receipt`);
  }
}