import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** One line style for every icon: 24×24, 1.5px stroke (set in styles.css). GitHub and LinkedIn: Feather, MIT. */
const PATHS: Record<string, string> = {
  email: 'M3 5.5h18v13H3zM3.5 6l8.5 7 8.5-7',
  cv: 'M12 4v11M7.5 10.5 12 15l4.5-4.5M4 19.5h16',
  github:
    'M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22',
  linkedin:
    'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM6 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
};

/** Decorative icon for a contact link, picked by the link's label ("Email", "GitHub", "LinkedIn", "CV"). */
@Component({
  selector: 'app-contact-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contact-icon' },
  template: `
    @if (path(); as d) {
      <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false">
        <path [attr.d]="d" />
      </svg>
    }
  `,
})
export class ContactIcon {
  readonly label = input.required<string>();
  protected readonly path = computed(() => PATHS[this.label().toLowerCase()] ?? null);
}
