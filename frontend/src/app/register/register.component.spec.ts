import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { RegisterComponent } from './register.component';

describe('RegisterComponent', () => {
  function setUp() {
    TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const fixture = TestBed.createComponent(RegisterComponent);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    const fill = (values: Record<string, string>) => {
      for (const [id, value] of Object.entries(values)) {
        const input = page.querySelector<HTMLInputElement>('#' + id)!;
        input.value = value;
        input.dispatchEvent(new Event('input'));
      }
    };
    const submit = () => {
      page.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
      fixture.detectChanges();
    };
    return { fixture, page, fill, submit, http: TestBed.inject(HttpTestingController) };
  }

  const valid = {
    firstName: 'Asha',
    lastName: 'Rao',
    email: 'asha@example.com',
    password: 'secret123',
    confirmPassword: 'secret123',
  };

  it('does not send an incomplete form', () => {
    const { page, submit, http } = setUp();
    submit();
    http.expectNone('/api/users');
    expect(page.textContent).toContain('Enter your email address.');
  });

  it('catches a password changed after it was confirmed', () => {
    const { page, fill, submit, http } = setUp();
    fill(valid);
    fill({ password: 'different1' });
    submit();
    http.expectNone('/api/users');
    expect(page.textContent).toContain("The passwords don't match.");
  });

  it('sends the details without the confirmation, and shows a taken email', () => {
    const { fixture, page, fill, submit, http } = setUp();
    fill(valid);
    submit();
    const request = http.expectOne('/api/users');
    expect(request.request.body.confirmPassword).toBeUndefined();

    const message = 'An account with this email already exists.';
    request.flush({ message, fieldErrors: { email: message } }, { status: 409, statusText: 'Conflict' });
    fixture.detectChanges();
    expect(page.querySelector('#email-error')!.textContent).toContain(message);
  });
});
