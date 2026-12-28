import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';

import { translocoTesting } from '../i18n/transloco-testing';
import { errorInterceptor } from './error-interceptor.service';

describe('errorInterceptor', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [translocoTesting()],
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
  });

  function fail(status: number, body: object | string | null = null) {
    const error = vi.fn();
    TestBed.inject(HttpClient).get('/api/test').subscribe({ error });
    TestBed.inject(HttpTestingController)
      .expectOne('/api/test')
      .flush(body, { status, statusText: 'Error' });
    return error.mock.calls[0][0];
  }

  it.each([
    [404, null, 'A keresett elem nem található', 'Resource not found'],
    [500, null, 'Szerverhiba történt', 'Internal server error'],
    [503, null, 'A szerver hibát jelzett (kód: 503)', 'Server returned code 503'],
    [400, {}, 'Hibás adatokat adtál meg', 'Validation error occurred'],
    [400, 'not json', 'Hiba történt', 'An error occurred'],
  ])('describes status %s with body %j in the active language', (status, body, hu, en) => {
    expect(fail(status, body)).toEqual({ title: hu, fieldErrors: {} });

    TestBed.inject(TranslocoService).setActiveLang('en');

    expect(fail(status, body)).toEqual({ title: en, fieldErrors: {} });
  });

  it('keeps the messages the API sends', () => {
    expect(fail(400, { field: 'Name', message: 'Foglalt név' })).toEqual({
      title: 'Foglalt név',
      fieldErrors: { name: ['Foglalt név'] },
    });
    expect(fail(401, { title: 'Hibás jelszó' }).title).toBe('Hibás jelszó');
  });
});
