import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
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

  constructor() {
    inject(Seo).apply(SITE.pages.home, home.jsonLd);
  }
}
