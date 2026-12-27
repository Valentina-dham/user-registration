import { Component, computed, input } from '@angular/core';

/** The card that fills in while someone registers, and shows their details afterwards. */
@Component({
  selector: 'app-member-card',
  template: `
    <div class="initials" aria-hidden="true">{{ initials() }}</div>
    <div>
      <p class="name">{{ name() || 'Your name' }}</p>
      <p>{{ email() || 'you@example.com' }}</p>
      @if (phone()) {
        <p>{{ phone() }}</p>
      }
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 2rem;
      width: 100%;
      max-width: 24rem;
      min-height: 15rem;
      padding: 1.5rem;
      color: var(--ink);
      background: var(--card);
      border-radius: 14px;
      overflow-wrap: anywhere;
    }
    .initials { min-height: 1em; font-size: 5.5rem; font-weight: 800; line-height: 0.9; letter-spacing: -0.05em; }
    p { margin: 0; }
    .name { font-size: 1.35rem; font-weight: 700; line-height: 1.25; }
  `,
})
export class MemberCardComponent {
  readonly firstName = input('');
  readonly lastName = input('');
  readonly email = input('');
  readonly phone = input<string | null>('');

  protected readonly name = computed(() =>
    `${this.firstName().trim()} ${this.lastName().trim()}`.trim(),
  );
  protected readonly initials = computed(() =>
    [this.firstName(), this.lastName()]
      .map((part) => Array.from(part.trim())[0] ?? '')
      .join('')
      .toUpperCase(),
  );
}
