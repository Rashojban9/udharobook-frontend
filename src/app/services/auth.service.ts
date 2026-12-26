import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginPayload, SignupPayload } from '../models/khata.models';
import { KhataStateService } from './khata-state.service';

const AUTH_STORAGE_KEY = 'udharobook_auth_session_v1';

export interface BackendApiResponse<T> {
  status: number;
  message: string;
  data: T;
  timestamp: string;
}

export interface UserProfileDto {
  shopName: string;
  ownerName: string;
  phoneNumber: string;
  email: string;
  location: string;
}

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
  private readonly apiBaseUrl = environment.apiBaseUrl.replace(/\/+$/, '');

  readonly session = signal<AuthSession>(this.loadSession());

  login(payload: LoginPayload) {
    return this.http
      .post<BackendApiResponse<string>>(`${this.apiBaseUrl}/public/login`, payload)
      .pipe(
        tap((res) => {
          const token = res?.data ?? '';
          this.setSession({
            authenticated: true,
            mode: 'backend',
            email: payload.email,
            token,
          });
        }),
        switchMap((res) =>
          this.getProfile().pipe(
            map(() => ({
              ok: true as const,
              mode: 'backend' as const,
              message: res?.message ?? 'User Login Successfully',
            }))
          )
        ),
        catchError((err: HttpErrorResponse) =>
          of({
            ok: false as const,
            mode: 'error' as const,
            message: this.extractErrorMessage(err, 'Login failed. Check your credentials or backend server.'),
          })
        )
      );
  }

  signup(payload: SignupPayload) {
    return this.http
      .post<BackendApiResponse<string>>(`${this.apiBaseUrl}/public/register`, payload)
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
        map((res) => ({
          ok: true as const,
          mode: 'backend' as const,
          message: res?.message ?? 'User created Successfully',
        })),
        catchError((err: HttpErrorResponse) =>
          of({
            ok: false as const,
            mode: 'error' as const,
            message: this.extractErrorMessage(err, 'Registration failed. Please check your details or backend server.'),
          })
        )
      );
  }

  getProfile() {
    const headers = this.authHeaders();
    if (!headers) {
      return of({
        ok: false as const,
        message: 'Not signed in with a backend account.',
        profile: null,
      });
    }

    return this.http
      .get<BackendApiResponse<UserProfileDto>>(`${this.apiBaseUrl}/auth/get_profile`, { headers })
      .pipe(
        tap((res) => {
          const p = res?.data;
          if (p) {
            this.khataState.updateProfile({
              shopName: p.shopName,
              ownerName: p.ownerName,
              phoneNumber: p.phoneNumber,
              email: p.email,
              location: p.location,
              verified: true,
            });
          }
        }),
        map((res) => ({
          ok: true as const,
          message: res?.message ?? 'Profile loaded',
          profile: res?.data ?? null,
        })),
        catchError((err: HttpErrorResponse) =>
          of({
            ok: false as const,
            message: this.extractErrorMessage(
              err,
              'Failed to load profile from backend.',
              true
            ),
            profile: null,
          })
        )
      );
  }

  updateProfile(payload: SignupPayload) {
    const headers = this.authHeaders();
    if (!headers) {
      this.khataState.updateProfile({
        shopName: payload.shopName,
        ownerName: payload.ownerName,
        phoneNumber: payload.phoneNumber,
        email: payload.email,
        location: payload.location,
        verified: true,
      });
      return of({ ok: true as const, message: 'Local demo profile updated.' });
    }

    return this.http
      .patch<BackendApiResponse<string>>(`${this.apiBaseUrl}/auth/update_profile`, payload, { headers })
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
          const current = this.session();
          this.setSession({ ...current, email: payload.email });
        }),
        map((res) => ({
          ok: true as const,
          message: res?.message ?? 'Updated profile successfully',
        })),
        catchError((err: HttpErrorResponse) =>
          of({
            ok: false as const,
            message: this.extractErrorMessage(err, 'Failed to update profile.', true),
          })
        )
      );
  }

  updatePassword(payload: { password: string; confirmPassword: string }) {
    const headers = this.authHeaders();
    if (!headers) {
      return of({
        ok: false as const,
        message: 'Sign in with your backend account to update your password.',
      });
    }

    return this.http
      .put<BackendApiResponse<string>>(`${this.apiBaseUrl}/auth/update_password`, payload, { headers })
      .pipe(
        map((res) => ({
          ok: true as const,
          message: res?.message ?? 'Updated password successfully',
        })),
        catchError((err: HttpErrorResponse) =>
          of({
            ok: false as const,
            message: this.extractErrorMessage(err, 'Failed to update password.', true),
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
    const headers = this.authHeaders();
    if (headers) {
      this.http
        .get<BackendApiResponse<string>>(`${this.apiBaseUrl}/auth/logout`, { headers })
        .pipe(catchError(() => of(null)))
        .subscribe();
    }
    this.setSession({
      authenticated: false,
      mode: 'demo',
      email: '',
    });
  }

  private authHeaders(): HttpHeaders | null {
    const current = this.session();
    if (current.mode !== 'backend' || !current.token) {
      return null;
    }
    return new HttpHeaders({ Authorization: `Bearer ${current.token}` });
  }

  private extractErrorMessage(
    err: HttpErrorResponse,
    fallback: string,
    isAuthenticatedEndpoint = false
  ): string {
    if (err.status === 0) {
      if (isAuthenticatedEndpoint) {
        return `Request blocked or unauthorized at ${this.apiBaseUrl} (status 0: backend returned 401/error without CORS headers or is unreachable).`;
      }
      return `Cannot reach backend at ${this.apiBaseUrl}. Ensure the backend is running or use Demo Khata mode.`;
    }
    const body = err.error;
    if (typeof body === 'string' && body.trim()) return body;
    if (body && typeof body === 'object') {
      if (Array.isArray(body.errors) && body.errors.length > 0) {
        const details = body.errors
          .map((e: { defaultMessage?: string; message?: string }) => e.defaultMessage || e.message)
          .filter(Boolean)
          .join(' • ');
        if (details) return details;
      }
      if (typeof body.message === 'string' && body.message.trim()) return body.message;
      if (err.status === 400) {
        return 'Validation failed (400 Bad Request). Check email format, 10-digit phone (e.g. +977 9841000100), and password (8-64 chars with uppercase, lowercase, number, and @$!%*?&).';
      }
      if (typeof body.error === 'string' && body.error.trim()) return body.error;
    }
    return fallback;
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
