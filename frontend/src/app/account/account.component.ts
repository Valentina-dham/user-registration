import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService, toApiError } from '../auth/auth.service';
import { MemberCardComponent } from '../shared/member-card.component';

@Component({
  selector: 'app-account',
  imports: [DatePipe, MemberCardComponent],
  template: `
    @if (user(); as user) {
      <main>
        <h1>Welcome, {{ user.firstName }}</h1>
        <p class="lead">You registered on {{ user.createdAt | date: 'longDate' }}.</p>
        <app-member-card
          [firstName]="user.firstName"
          [lastName]="user.lastName"
          [email]="user.email"
          [phone]="user.phone"
        />
        @if (error()) {
          <p class="notice bad" role="alert">{{ error() }}</p>
        }
        <button class="button" type="button" (click)="signOut()">Sign out</button>
      </main>
    }
  `,
  styles: `
    :host { display: block; min-height: 100vh; border-top: 1rem solid var(--panel); }
    main { max-width: 30rem; margin: 0 auto; padding: 4rem 1.5rem; }
    app-member-card { margin-bottom: 2rem; }
  `,
})
export class AccountComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly user = this.auth.user;
  protected readonly error = signal('');

  protected signOut(): void {
    this.auth.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: (error) => this.error.set(toApiError(error).message),
    });
  }
}
