import { DOCUMENT, Injectable, Injector, afterNextRender, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

/** Blocks that fade in the first time they scroll into view. Nested matches are skipped. */
const REVEAL = '.row, .entry, .impl, .section, .columns, .figure';

/**
 * Browser-only scroll reveals. The prerendered HTML is complete without them, and they are skipped
 * when the reader prefers reduced motion.
 */
@Injectable({ providedIn: 'root' })
export class ScrollEffects {
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly router = inject(Router);

  private observer?: IntersectionObserver;

  start(): void {
    this.observe();
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => afterNextRender(() => this.observe(), { injector: this.injector }));
  }

  private observe(): void {
    this.observer?.disconnect();
    const win = this.document.defaultView;
    const main = this.document.getElementById('main');
    if (!win || !main || !('IntersectionObserver' in win)) return;
    if (win.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observer = new IntersectionObserver(
      (records) => {
        for (const record of records) {
          if (!record.isIntersecting) continue;
          observer.unobserve(record.target);
          record.target.classList.add('is-in');
        }
      },
      // The tall top margin counts blocks above the screen as seen, so a jump past them (End key,
      // anchor links) never leaves them hidden.
      { rootMargin: '100000px 0px -8% 0px' },
    );
    this.observer = observer;

    // Only blocks that start below the fold get hidden, so nothing visible flickers.
    for (const el of main.querySelectorAll<HTMLElement>(REVEAL)) {
      if (el.parentElement?.closest(REVEAL) || el.getBoundingClientRect().top <= win.innerHeight) continue;
      el.classList.add('scroll-reveal');
      observer.observe(el);
    }
  }
}
