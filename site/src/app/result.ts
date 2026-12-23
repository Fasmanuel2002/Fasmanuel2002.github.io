import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export interface Metric {
  figure: string;
  label: string;
  note: string | null;
}

/**
 * A project's headline result: the figure as the visual anchor, then what it measures.
 * The visually hidden ". " keeps label and note apart in text read without CSS (S24).
 */
@Component({
  selector: 'app-result',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p>
      <span class="result__figure">{{ metric().figure }}</span>&ngsp;<span class="result__label">{{
        metric().label
      }}</span>
      @if (metric().note; as note) {
        <span class="visually-hidden">. </span><span class="result__note">{{ note }}</span>
      }
    </p>
  `,
})
export class Result {
  readonly metric = input.required<Metric>();
}
