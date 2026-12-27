import { Component, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

/** Shows a control's first error once the person has left the field. */
@Component({
  selector: 'app-field-error',
  template: `
    @if (control().touched && firstError(); as message) {
      <span>{{ message }}</span>
    }
  `,
  styles: `
    :host { color: var(--error); font-size: 0.9rem; }
    :host:empty { display: none; }
  `,
  host: { 'aria-live': 'polite' },
})
export class FieldErrorComponent {
  readonly control = input.required<AbstractControl>();
  /** Error key to message. A "server" error brings its own message. */
  readonly messages = input<Record<string, string>>({});

  protected firstError(): string | null {
    const errors = this.control().errors;
    if (!errors) {
      return null;
    }
    const key = Object.keys(errors)[0];
    return key === 'server' ? errors['server'] : (this.messages()[key] ?? 'Check this field.');
  }
}
