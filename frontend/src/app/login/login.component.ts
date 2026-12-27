import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService, toApiError } from '../auth/auth.service';
import { FieldErrorComponent } from '../shared/field-error.component';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, FieldErrorComponent],
  template: `
    <main>
      <h1>Sign in</h1>
      <p class="lead">New here? <a routerLink="/register">Create an account</a></p>

      @if (formError()) {
        <p class="notice bad" role="alert">{{ formError() }}</p>
      } @else if (registeredEmail) {
        <p class="notice" role="status">Account created. Sign in to open it.</p>
      }

      <form class="form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div class="field">
          <label for="email">Email</label>
          <input id="email" type="email" formControlName="email" autocomplete="username" aria-describedby="email-error" />
          <app-field-error id="email-error" [control]="form.controls.email" [messages]="{ required: 'Enter your email address.' }" />
        </div>
        <div class="field">
          <label for="password">Password</label>
          <input id="password" type="password" formControlName="password" autocomplete="current-password" aria-describedby="password-error" />
          <app-field-error id="password-error" [control]="form.controls.password" [messages]="{ required: 'Enter your password.' }" />
        </div>
        <button class="button" type="submit" [disabled]="busy()">
          {{ busy() ? 'Signing in…' : 'Sign in' }}
        </button>
      </form>
    </main>
  `,
  styles: `
    :host { display: block; min-height: 100vh; border-top: 1rem solid var(--panel); }
    main { max-width: 30rem; margin: 0 auto; padding: 4rem 1.5rem; }
  `,
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /** Set when the person has just come from the registration page. */
  protected readonly registeredEmail: string =
    this.router.getCurrentNavigation()?.extras.state?.['registeredEmail'] ?? '';

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: [this.registeredEmail, Validators.required],
    password: ['', Validators.required],
  });
  protected readonly busy = signal(false);
  protected readonly formError = signal('');

  protected submit(): void {
    this.formError.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.busy.set(true);
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => this.router.navigate(['/account']),
      error: (error) => {
        this.busy.set(false);
        this.formError.set(toApiError(error).message);
      },
    });
  }
}
