import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { catchError, map, of, tap } from 'rxjs';
import { LoginPayload, SignupPayload } from '../models/khata.models';
import { KhataStateService } from './khata-state.service';

const AUTH_STORAGE_KEY = 'udharobook_auth_session_v1';
const API_BASE_URL = 'http://localhost:8080/api';

export interface AuthSession {
  authenticated: boolean;
  mode: 'backend' | 'demo';
  email: string;
  token?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly khataState = inject(KhataStateService);

  readonly session = signal<AuthSession>(this.loadSession());

  login(payload: LoginPayload) {
    return this.http
      .post(`${API_BASE_URL}/public/login`, payload, { responseType: 'text' })
      .pipe(
        tap((token) => {
          this.setSession({
            authenticated: true,
            mode: 'backend',
            email: payload.email,
            token,
          });
        }),
        map(() => ({ ok: true as const, mode: 'backend' as const })),
        catchError(() =>
          of({
            ok: false as const,
            mode: 'error' as const,
            message:
              'Backend API unreachable or no login controller exposed yet. You can continue in Demo Khata mode.',
          })
        )
      );
  }

  signup(payload: SignupPayload) {
    return this.http
      .post(`${API_BASE_URL}/public/signup`, payload, { responseType: 'text' })
      .pipe(
        tap(() => {
          this.khataState.updateProfile({
            shopName: payload.shopName,
            ownerName: payload.ownerName,
            phoneNumber: payload.phoneNumber,
            email: payload.email,
            location: payload.location,
            verified: true,
          });
        }),
        map(() => ({ ok: true as const, mode: 'backend' as const })),
        catchError(() =>
          of({
            ok: false as const,
            mode: 'error' as const,
            message:
              'Backend API unreachable or no signup controller exposed yet. You can still create your local Khata profile in Demo mode.',
          })
        )
      );
  }

  enterDemoMode(customProfile?: Partial<SignupPayload>): void {
    if (customProfile) {
      const current = this.khataState.profile();
      this.khataState.updateProfile({
        ...current,
        shopName: customProfile.shopName || current.shopName,
        ownerName: customProfile.ownerName || current.ownerName,
        phoneNumber: customProfile.phoneNumber || current.phoneNumber,
        email: customProfile.email || current.email,
        location: customProfile.location || current.location,
      });
    }
    this.setSession({
      authenticated: true,
      mode: 'demo',
      email: this.khataState.profile().email,
    });
  }

  signOut(): void {
    const current = this.session();
    if (current.mode === 'backend' && current.token) {
      const headers = new HttpHeaders({ Authorization: `Bearer ${current.token}` });
      this.http.post(`${API_BASE_URL}/public/logout`, {}, { headers, responseType: 'text' })
        .pipe(catchError(() => of(null)))
        .subscribe();
    }
    this.setSession({
      authenticated: false,
      mode: 'demo',
      email: '',
    });
  }

  private setSession(session: AuthSession): void {
    this.session.set(session);
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage errors
    }
  }

  private loadSession(): AuthSession {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as AuthSession;
      }
    } catch {
      // Fallback
    }
    // Default into authenticated demo session so dashboard loads immediately
    return {
      authenticated: true,
      mode: 'demo',
      email: 'suman@shresthakirana.com',
    };
  }
}
