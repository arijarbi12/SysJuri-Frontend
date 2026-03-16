import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';

export type UserLite = {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  photoUrl?: string | null;
};

@Injectable({ providedIn: 'root' })
export class UsersService {
  constructor(private http: HttpClient) {}

  // ⚠️ tu dois avoir cet endpoint côté backend (sinon 404)
  search(q: string) {
    const params = new HttpParams().set('q', q);
    return this.http.get<UserLite[]>(`${environment.apiUrl}/users/search`, { params });
  }
}