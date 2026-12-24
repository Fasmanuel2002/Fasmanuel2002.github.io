import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { dayAt } from '../../calendar-day';
import { SITE } from '../../content/content';
import github from '../../content/github.json';
import home from '../../content/home.json';
import { Seo } from '../../seo';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class Home {
  protected readonly site = SITE;
  protected readonly page = home;
  protected readonly github = github;

  /** The calendar day shown below the calendar, counted from its first day. Starts on the last active one. */
  protected readonly selected = signal(github.days.map((day) => day.count > 0).lastIndexOf(true));
  protected readonly column = computed(() => Math.floor(this.selected() / 7));
  protected readonly day = computed(() => github.days[this.selected()]);
  protected readonly date = computed(() =>
    new Date(Date.parse(github.firstDay) + this.selected() * 86_400_000).toISOString().slice(0, 10),
  );
  // In UTC, so the prerendered page and every browser show the same date.
  protected readonly dateDisplay = computed(() =>
    new Date(this.date()).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' }),
  );

  constructor() {
    inject(Seo).apply(SITE.pages.home, home.jsonLd);
  }

  protected selectAt(event: MouseEvent, half: { firstWeek: number; weeks: number }): void {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    this.selected.set(dayAt(x, y, half, github.days.length) ?? this.selected());
  }

  protected step(by: 1 | -1): void {
    if (github.days[this.selected() + by]) this.selected.update((day) => day + by);
  }
}
