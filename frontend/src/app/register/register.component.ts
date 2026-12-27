import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService, toApiError } from '../auth/auth.service';
import { FieldErrorComponent } from '../shared/field-error.component';
import { MemberCardComponent } from '../shared/member-card.component';

function notBlank(control: AbstractControl<string>): ValidationErrors | null {
  return control.value.trim() ? null : { required: true };
}

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, FieldErrorComponent, MemberCardComponent],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  // These rules mirror RegisterRequest.java. The server checks them again.
  protected readonly form = inject(NonNullableFormBuilder).group({
    firstName: ['', [notBlank, Validators.maxLength(50)]],
    lastName: ['', [notBlank, Validators.maxLength(50)]],
    email: ['', [notBlank, Validators.email, Validators.maxLength(254)]],
    phone: ['', Validators.pattern(/^\+?[0-9 ()-]{7,19}$/)],
    password: ['', [Validators.required, Validators.pattern(/^(?=.*[A-Za-z])(?=.*[0-9]).{8,72}$/)]],
    confirmPassword: [
      '',
      (control: AbstractControl): ValidationErrors | null =>
        control.value === (control.parent?.get('password')?.value ?? '') ? null : { mismatch: true },
    ],
  });
  protected readonly value = toSignal(this.form.valueChanges, { initialValue: this.form.value });
  protected readonly saving = signal(false);
  protected readonly formError = signal('');

  protected readonly nameMessages = { required: 'Enter your name.', maxlength: 'Use 50 characters or fewer.' };
  protected readonly emailMessages = {
    required: 'Enter your email address.',
    email: 'Enter a valid email address, like you@example.com.',
    maxlength: 'Use 254 characters or fewer.',
  };
  protected readonly phoneMessages = { pattern: 'Enter a valid phone number, or leave this empty.' };
  protected readonly passwordMessages = {
    required: 'Choose a password.',
    pattern: 'Use 8 to 72 characters with at least one letter and one number.',
  };
  protected readonly confirmMessages = { mismatch: "The passwords don't match." };

  protected passwordChanged(): void {
    this.form.controls.confirmPassword.updateValueAndValidity();
  }

  protected submit(): void {
    this.formError.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const { confirmPassword, ...details } = this.form.getRawValue();
    this.auth.register(details).subscribe({
      next: (user) =>
        this.router.navigate(['/login'], { state: { registeredEmail: user.email } }),
      error: (error) => {
        this.saving.set(false);
        const { message, fieldErrors } = toApiError(error);
        this.formError.set(message);
        for (const [field, text] of Object.entries(fieldErrors)) {
          const control = this.form.get(field);
          control?.setErrors({ server: text });
          control?.markAsTouched();
        }
      },
    });
  }
}
