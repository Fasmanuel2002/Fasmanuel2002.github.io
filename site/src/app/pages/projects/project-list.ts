import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface ProjectCard {
  slug: string;
  path: string;
  title: string;
  summary: string;
  context: { label: string; organization: string; url: string | null } | null;
  date: string | null;
  dateDisplay: string | null;
  metric: { figure: string; label: string; note: string | null };
  technologies: string[];
  repository: { url: string; name: string };
  pdf: { href: string; documentType: string } | null;
}

/**
 * Project rows led by their main result, used on Home and on /projects. The title link covers the
 * whole row. `detailed` (/projects) adds the note on the result, the technologies and the links.
 */
@Component({
  selector: 'app-project-list',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (card of cards(); track card.slug) {
      <article class="row" [attr.aria-labelledby]="card.slug + '-title'">
        <div class="row__body">
          <h3 class="row__title" [id]="card.slug + '-title'">
            <a class="row__link" [routerLink]="card.path">{{ card.title }}</a>
          </h3>
          <p class="row__summary">{{ card.summary }}</p>
          @if (detailed()) {
            <p class="tech"><span class="label">Technologies</span> {{ card.technologies.join(', ') }}</p>
            <ul class="link-list row__links">
              <li>
                <a [href]="card.repository.url"
                  >Code on GitHub<span class="visually-hidden">: {{ card.repository.name }}</span></a
                >
              </li>
              @if (card.pdf; as pdf) {
                <li>
                  <a [href]="pdf.href" type="application/pdf">{{ pdf.documentType }} (PDF)</a>
                </li>
              }
            </ul>
          }
        </div>
        <p class="row__metric">
          <span class="row__figure">{{ card.metric.figure }}</span
          >&ngsp;<span class="row__label">{{ card.metric.label }}</span>
          @if (detailed() && card.metric.note) {
            <span class="visually-hidden">. </span><span class="row__note">{{ card.metric.note }}</span>
          }
        </p>
        <div class="row__meta">
          @if (card.context; as context) {
            <p>{{ context.label }}</p>
            <p>
              @if (detailed() && context.url) {
                <a [href]="context.url">{{ context.organization }}</a>
              } @else {
                {{ context.organization }}
              }
            </p>
          }
          @if (card.dateDisplay) {
            <p>
              <time [attr.datetime]="card.date">{{ card.dateDisplay }}</time>
            </p>
          }
        </div>
        <svg class="row__arrow" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
          <path d="M4 12h16M14 6l6 6-6 6" />
        </svg>
      </article>
    }
  `,
})
export class ProjectList {
  readonly cards = input.required<readonly ProjectCard[]>();
  readonly detailed = input(false);
}
