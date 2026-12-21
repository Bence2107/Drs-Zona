import { ApplicationConfig, ErrorHandler, LOCALE_ID } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';

import { routes } from './app.routes';
import { provideApiConfiguration } from './api/api-configuration';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './interceptors/auth.interceptor';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { TranslatedPaginatorIntl } from './services/translated-paginator-intl';
import { errorInterceptor } from './services/error-interceptor.service';
import { provideI18n } from './i18n/provide-i18n';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),
    provideHttpClient(withInterceptors([errorInterceptor])),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideNativeDateAdapter(),
    provideRouter(routes),
    {
      provide: ErrorHandler,
    },
    provideRouter(
      routes,
      withInMemoryScrolling({
        scrollPositionRestoration: 'top',
        anchorScrolling: 'enabled',
      }),
    ),
    // Relative URLs: the dev proxy forwards them to the API on whatever port it runs, prod serves both from one origin
    provideApiConfiguration(''),
    provideI18n(),
    // Cannot change at runtime; only the datepickers of the Hungarian-only admin dialogs still read it
    { provide: LOCALE_ID, useValue: 'hu-HU' },
    { provide: MatPaginatorIntl, useClass: TranslatedPaginatorIntl },
  ],
};
