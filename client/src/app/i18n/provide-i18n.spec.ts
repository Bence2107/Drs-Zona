import { ApplicationInitStatus } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { MatPaginator, MatPaginatorIntl } from '@angular/material/paginator';
import { TranslocoService } from '@jsverse/transloco';

import en from '../../../public/i18n/en.json';
import hu from '../../../public/i18n/hu.json';
import { LanguageService } from '../services/language.service';
import { TranslatedPaginatorIntl } from '../services/translated-paginator-intl';
import { provideI18n } from './provide-i18n';

describe('provideI18n', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.setItem('language', 'hu');
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideI18n(),
        { provide: MatPaginatorIntl, useClass: TranslatedPaginatorIntl },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => localStorage.clear());

  async function start() {
    http.expectOne('/i18n/hu.json').flush(hu);
    await TestBed.inject(ApplicationInitStatus).donePromise;
    TestBed.tick();
  }

  it('waits for the first language before the app starts', async () => {
    expect(TestBed.inject(ApplicationInitStatus).done).toBe(false);

    await start();

    expect(TestBed.inject(ApplicationInitStatus).done).toBe(true);
    expect(TestBed.inject(TranslocoService).translate('paginator.nextPage')).toBe(
      hu.paginator.nextPage,
    );
    expect(document.documentElement.lang).toBe('hu');
  });

  it('switches <html lang> and a rendered paginator without a reload', async () => {
    await start();
    const fixture = TestBed.createComponent(MatPaginator);
    fixture.componentRef.setInput('length', 20);
    fixture.componentRef.setInput('pageSize', 10);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Elemek oldalanként:');
    expect(element.textContent).toContain('1 / 2. oldal');

    TestBed.inject(LanguageService).use('en');
    TestBed.tick();
    http.expectOne('/i18n/en.json').flush(en);
    fixture.detectChanges();

    expect(document.documentElement.lang).toBe('en');
    expect(element.textContent).toContain('Items per page:');
    expect(element.textContent).toContain('Page 1 of 2');
    expect(element.querySelector('.mat-mdc-paginator-navigation-next')?.ariaLabel).toBe(
      'Next page',
    );
  });

  it('keeps the newest choice when an older language loads late', async () => {
    await start();
    const languageService = TestBed.inject(LanguageService);

    languageService.use('en');
    TestBed.tick();
    const slow = http.expectOne('/i18n/en.json');
    languageService.use('hu');
    TestBed.tick();
    if (!slow.cancelled) slow.flush(en);

    expect(TestBed.inject(TranslocoService).getActiveLang()).toBe('hu');
  });

  it('starts the app even when the translations cannot be loaded', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    // Transloco retries a failed request twice before giving up
    for (let attempt = 0; attempt < 3; attempt++) {
      http.expectOne('/i18n/hu.json').flush(null, { status: 503, statusText: 'Unavailable' });
    }
    await TestBed.inject(ApplicationInitStatus).donePromise;

    expect(TestBed.inject(ApplicationInitStatus).done).toBe(true);
    vi.restoreAllMocks();
  });
});
