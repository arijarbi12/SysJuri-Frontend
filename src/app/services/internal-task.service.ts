import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { InternalTask } from '../models/internal-task.model';

@Injectable({
  providedIn: 'root'
})
export class InternalTaskService {
  private readonly apiUrl = 'http://localhost:8080/api/internal-tasks';

  constructor(private http: HttpClient) {}

  getAll(): Observable<InternalTask[]> {
    return this.http.get<InternalTask[]>(this.apiUrl);
  }

  create(task: InternalTask): Observable<InternalTask> {
    return this.http.post<InternalTask>(this.apiUrl, task);
  }

  updateStatus(id: number, status: 'EN_COURS' | 'TERMINEE'): Observable<InternalTask> {
    return this.http.patch<InternalTask>(`${this.apiUrl}/${id}/status`, { status });
  }

  getByAssignedUser(userId: number): Observable<InternalTask[]> {
    return this.http.get<InternalTask[]>(`${this.apiUrl}/assigned/${userId}`);
  }
}