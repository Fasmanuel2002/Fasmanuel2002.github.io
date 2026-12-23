import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { UrlSerializer, provideRouter, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { routes } from './app.routes';
import { TrailingSlashUrlSerializer } from './trailing-slash';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
      // Cross-fade between pages (styles.css, "Page transitions"); browsers without support just swap.
      withViewTransitions({ skipInitialTransition: true }),
    ),
    provideClientHydration(),
    { provide: UrlSerializer, useClass: TrailingSlashUrlSerializer },
  ],
};
