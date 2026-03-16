import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map, switchMap, take, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface AuthResponse {
  token: string;
}

export type RoleType =
  | 'ADMIN'
  | 'AVOCAT'
  | 'ASSISTANTE_BUREAU'
  | 'ASSISTANTE_TRIBUNAL';

export interface MeDto {
  id: number;
  nom: string;
  prenom: string;
  email: string;

  roles: RoleType[];
  role: RoleType | '';

  active: boolean;
  banned: boolean;

  photoUrl?: string | null;
  tel?: string | null;
  cin?: string | null;
  sexe?: string | null;
  ville?: string | null;
  specialite?: string | null;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'sysjuri_token';
  private memoryToken: string | null = null;

  me$ = new BehaviorSubject<MeDto | null>(null);

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  private get isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  get token(): string | null {
    if (!this.isBrowser) return null;

    if (this.memoryToken) return this.memoryToken;

    try {
      const t = localStorage.getItem(this.tokenKey);
      this.memoryToken = t && t.trim().length ? t : null;
      return this.memoryToken;
    } catch {
      return this.memoryToken;
    }
  }

  setToken(token: string): void {
    if (!this.isBrowser) return;

    this.memoryToken = token;

    try {
      localStorage.setItem(this.tokenKey, token);
    } catch {
      // localStorage bloqué, on garde le token en mémoire
    }
  }

  clearToken(): void {
    this.memoryToken = null;

    try {
      if (this.isBrowser) {
        localStorage.removeItem(this.tokenKey);
      }
    } catch {}
  }

  logout(): void {
    this.clearToken();
    this.me$.next(null);
  }

  isLoggedIn(): boolean {
    return !!this.token;
  }

  initFromStorage(): void {
    if (this.token && !this.me$.value) {
      this.fetchMe().pipe(take(1)).subscribe();
    }
  }

  private pickMainRole(roles: RoleType[]): RoleType | '' {
    const priority: RoleType[] = [
      'ADMIN',
      'AVOCAT',
      'ASSISTANTE_BUREAU',
      'ASSISTANTE_TRIBUNAL'
    ];

    return priority.find(r => roles.includes(r)) ?? '';
  }

  login(email: string, password: string, recaptchaToken: string): Observable<void> {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/auth/login`, {
        email,
        password,
        recaptchaToken
      })
      .pipe(
        tap(res => this.setToken(res.token)),
        switchMap(() => this.fetchMe()),
        map(() => void 0)
      );
  }

  fetchMe(): Observable<MeDto | null> {
    if (!this.token) {
      this.me$.next(null);
      return of(null);
    }

    return this.http.get<any>(`${environment.apiUrl}/me`).pipe(
      map(raw => {
        const roles: RoleType[] =
          Array.isArray(raw?.roles)
            ? raw.roles
            : raw?.role
              ? [raw.role]
              : [];

        const me: MeDto = {
          id: raw?.id,
          nom: raw?.nom ?? '',
          prenom: raw?.prenom ?? '',
          email: raw?.email ?? '',

          roles,
          role: this.pickMainRole(roles),

          active: raw?.active !== false,
          banned: !!raw?.banned,

          photoUrl: raw?.photoUrl ?? null,
          tel: raw?.tel ?? null,
          cin: raw?.cin ?? null,
          sexe: raw?.sexe ?? null,
          ville: raw?.ville ?? null,
          specialite: raw?.specialite ?? null
        };

        return me;
      }),
      tap(me => this.me$.next(me)),
      catchError((err) => {
        console.error('Erreur fetchMe', err);
        this.me$.next(null);
        return of(null);
      }),
      take(1)
    );
  }

  ensureMeLoaded(): Observable<MeDto | null> {
    if (!this.token) return of(null);
    if (this.me$.value) return of(this.me$.value);
    return this.fetchMe();
  }

  hasRole(...roles: RoleType[]): boolean {
    const mine = this.me$.value?.roles ?? [];
    return roles.some(r => mine.includes(r));
  }
}