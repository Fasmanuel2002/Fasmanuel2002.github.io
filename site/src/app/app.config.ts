import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { PreloadAllModules, UrlSerializer, provideRouter, withInMemoryScrolling, withPreloading } from '@angular/router';
import { routes } from './app.routes';
import { TrailingSlashUrlSerializer } from './trailing-slash';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
      // Fetch the other pages' code once the first page is ready, so menu clicks do not wait for the network.
      withPreloading(PreloadAllModules),
    ),
    provideClientHydration(),
    { provide: UrlSerializer, useClass: TrailingSlashUrlSerializer },
  ],
};
