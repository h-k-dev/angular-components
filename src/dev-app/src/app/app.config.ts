// Globals
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withHashLocation } from '@angular/router';

// App
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Hash URLs: GitHub Pages serves no fallback document for a deep link.
    provideRouter(routes, withComponentInputBinding(), withHashLocation()),
  ],
};
