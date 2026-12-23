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

/** The /projects catalog: the same results table as Home, with the technologies, links and notes. */
@Component({
  selector: 'app-project-list',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="results">
      @for (card of cards(); track card.slug) {
        <article [attr.aria-labelledby]="card.slug + '-title'">
          <div>
            <h3 [id]="card.slug + '-title'">
              <a [routerLink]="card.path">{{ card.title }}</a>
            </h3>
            <p>{{ card.summary }}</p>
            @if (card.context; as context) {
              <p class="tech">
                {{ context.label }},
                @if (context.url) {
                  <a [href]="context.url">{{ context.organization }}</a>
                } @else {
                  {{ context.organization }}
                }
              </p>
            }
            <p class="tech"><span class="label">Technologies</span> {{ card.technologies.join(', ') }}</p>
            <ul class="link-list">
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
          </div>
          <p class="results__result">
            <span class="results__figure">{{ card.metric.figure }}</span
            >&ngsp;<span>{{ card.metric.label }}</span>
            @if (card.metric.note) {
              <span class="visually-hidden">. </span><span class="results__note">{{ card.metric.note }}</span>
            }
          </p>
          @if (card.dateDisplay) {
            <time [attr.datetime]="card.date">{{ card.dateDisplay }}</time>
          }
        </article>
      }
    </div>
  `,
})
export class ProjectList {
  readonly cards = input.required<readonly ProjectCard[]>();
}
