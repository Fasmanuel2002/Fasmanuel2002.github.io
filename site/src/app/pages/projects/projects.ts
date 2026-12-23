import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SITE } from '../../content/content';
import projects from '../../content/projects.json';
import { Seo } from '../../seo';
import { ProjectList } from './project-list';

/** Project catalog: one entry per featured project, each linking to its own page. */
@Component({
  selector: 'app-projects',
  imports: [ProjectList],
  templateUrl: './projects.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class Projects {
  protected readonly page = projects;

  constructor() {
    inject(Seo).apply(SITE.pages.projects, projects.jsonLd);
  }
}
