import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, switchMap, tap, timeout } from 'rxjs';

import { ApiError, RegisterRequest, User } from './auth.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly currentUser = signal<User | null>(null);

  readonly user = this.currentUser.asReadonly();

  /** Also makes the server issue the XSRF-TOKEN cookie that later POSTs need. */
  loadCurrentUser(): Observable<User | null> {
    return this.http.get<User | null>('/api/auth/me').pipe(
      timeout({ first: 4000 }),
      catchError(() => of(null)),
      tap((user) => this.currentUser.set(user ?? null)),
    );
  }

  register(request: RegisterRequest): Observable<User> {
    return this.http.post<User>('/api/users', request);
  }

  login(email: string, password: string): Observable<User | null> {
    // Spring Security's form login reads form fields, not JSON.
    const body = new HttpParams({ fromObject: { email, password } });
    return this.http
      .post('/api/auth/login', body)
      .pipe(switchMap(() => this.loadCurrentUser()));
  }

  logout(): Observable<void> {
    // Signing out clears the CSRF cookie; loading the user again fetches a new one.
    return this.http.post('/api/auth/logout', null).pipe(
      switchMap(() => this.loadCurrentUser()),
      map(() => undefined),
    );
  }
}

/** Turns any failed request into something a form can show. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof HttpErrorResponse) {
    if (typeof error.error?.message === 'string' && error.error.fieldErrors) {
      return error.error as ApiError;
    }
    if (error.status === 403) {
      return { message: 'This page has expired. Reload it and try again.', fieldErrors: {} };
    }
  }
  return { message: "Can't reach the server. Try again in a moment.", fieldErrors: {} };
}
