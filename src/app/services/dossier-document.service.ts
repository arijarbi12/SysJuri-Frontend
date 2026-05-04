import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { DossierDocument } from '../models/dossier-document.model';

@Injectable({
  providedIn: 'root'
})
export class DossierDocumentService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/dossier-documents`;

  getByDossier(dossierId: number): Observable<DossierDocument[]> {
    return this.http.get<DossierDocument[]>(`${this.apiUrl}/${dossierId}`);
  }

  upload(dossierId: number, file: File): Observable<DossierDocument> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<DossierDocument>(
      `${this.apiUrl}/${dossierId}/upload`,
      formData
    );
  }

  download(documentId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/download/${documentId}`, {
      responseType: 'blob'
    });
  }

  remove(documentId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${documentId}`);
  }
}