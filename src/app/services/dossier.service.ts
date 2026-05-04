import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { Dossier, DossierStatus } from '../models/dossier.model';
import { DossierHistorique } from '../models/dossier-historique.model';
import { PageResponse } from '../models/page-response.model';

@Injectable({
  providedIn: 'root'
})
export class DossierService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/dossiers`;

  getAllAdvanced(filters: {
    keyword?: string;
    status?: DossierStatus | '';
    reference?: string;
    titre?: string;
    demandeur?: string;
    defendeur?: string;
    juridiction?: string;
    createdBy?: string;
    updatedBy?: string;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: 'asc' | 'desc';
  }): Observable<PageResponse<Dossier>> {
    let params = new HttpParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        params = params.set(key, String(value));
      }
    });

    return this.http.get<PageResponse<Dossier>>(this.apiUrl, { params });
  }

  getById(id: number): Observable<Dossier> {
    return this.http.get<Dossier>(`${this.apiUrl}/${id}`);
  }

  create(payload: Dossier): Observable<Dossier> {
    return this.http.post<Dossier>(this.apiUrl, payload);
  }

  update(id: number, payload: Dossier): Observable<Dossier> {
    return this.http.put<Dossier>(`${this.apiUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getHistorique(id: number): Observable<DossierHistorique[]> {
    return this.http.get<DossierHistorique[]>(`${this.apiUrl}/${id}/historique`);
  }

  getHistoriqueApercu(id: number): Observable<DossierHistorique[]> {
    return this.http.get<DossierHistorique[]>(`${this.apiUrl}/${id}/historique/apercu`);
  }

  getHistoriquePage(
    id: number,
    filters: {
      action?: string;
      actor?: string;
      search?: string;
      page?: number;
      size?: number;
      sortBy?: string;
      sortDir?: 'asc' | 'desc';
    }
  ): Observable<PageResponse<DossierHistorique>> {
    let params = new HttpParams()
      .set('page', String(filters.page ?? 0))
      .set('size', String(filters.size ?? 10))
      .set('sortBy', filters.sortBy ?? 'actionDate')
      .set('sortDir', filters.sortDir ?? 'desc');

    if (filters.action?.trim()) {
      params = params.set('action', filters.action.trim());
    }

    if (filters.actor?.trim()) {
      params = params.set('actor', filters.actor.trim());
    }

    if (filters.search?.trim()) {
      params = params.set('search', filters.search.trim());
    }

    return this.http.get<PageResponse<DossierHistorique>>(
      `${this.apiUrl}/${id}/historique/page`,
      { params }
    );
  }

  exportPdf(id: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${id}/export/pdf`, {
      responseType: 'blob'
    });
  }

  exportExcel(id: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${id}/export/excel`, {
      responseType: 'blob'
    });
  }
}