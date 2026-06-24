import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, finalize, timer, Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { User, AuthResponse, LoginRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly authUrl = environment.authUrl;

  private tokenSubject = new BehaviorSubject<string | null>(this.getStoredToken());
  private userSubject = new BehaviorSubject<User | null>(this.getStoredUser());
  private refreshTimerSub?: Subscription;

  /** Observable del token actual */
  readonly token$ = this.tokenSubject.asObservable();
  /** Observable del usuario actual */
  readonly user$ = this.userSubject.asObservable();

  /** Iniciar sesión */
  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.authUrl}/login`, credentials).pipe(
      tap((response) => {
        this.storeSession(response);
        this.scheduleTokenRefresh(response.expiresIn);
      })
    );
  }

  /** Cerrar sesión */
  logout(): void {
    this.clearSession();
    this.router.navigate(['/login']);
  }

  /** Refrescar token */
  refreshToken(): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.authUrl}/refresh`, {}).pipe(
      tap((response) => {
        this.storeSession(response);
        this.scheduleTokenRefresh(response.expiresIn);
      })
    );
  }

  /** ¿Está autenticado el usuario? */
  isAuthenticated(): boolean {
    const token = this.tokenSubject.value;
    return !!token;
  }

  /** ¿Tiene el rol especificado? */
  hasRole(role: string): boolean {
    const user = this.userSubject.value;
    return user?.rol === role;
  }

  /** Obtener token actual sincronamente */
  getToken(): string | null {
    return this.tokenSubject.value;
  }

  /** Obtener usuario actual sincronamente */
  getUser(): User | null {
    return this.userSubject.value;
  }

  // ── Helpers privados ──

  private storeSession(response: AuthResponse): void {
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
    this.tokenSubject.next(response.token);
    this.userSubject.next(response.user);
  }

  private clearSession(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.tokenSubject.next(null);
    this.userSubject.next(null);
    this.refreshTimerSub?.unsubscribe();
  }

  private getStoredToken(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem('token');
  }

  private getStoredUser(): User | null {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  }

  /** Programar refresh automático N ms antes de expirar */
  private scheduleTokenRefresh(expiresInMs: number): void {
    this.refreshTimerSub?.unsubscribe();
    const refreshAt = expiresInMs - environment.tokenRefreshMargin;
    if (refreshAt > 0) {
      this.refreshTimerSub = timer(refreshAt).subscribe(() => {
        this.refreshToken().subscribe();
      });
    }
  }
}
