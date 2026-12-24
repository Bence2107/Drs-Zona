import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { TranslationLoader } from './translation-loader';

describe('TranslationLoader', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it.each([
    ['hu', '/i18n/hu.json'],
    ['en', '/i18n/en.json'],
    ['admin/hu', '/i18n/admin/hu.json'],
    // Admin pages stay Hungarian in English mode
    ['admin/en', '/i18n/admin/hu.json'],
  ])('loads %s from %s', (path, url) => {
    const next = vi.fn();
    TestBed.inject(TranslationLoader).getTranslation(path).subscribe(next);

    TestBed.inject(HttpTestingController).expectOne(url).flush({ key: 'value' });

    expect(next).toHaveBeenCalledWith({ key: 'value' });
  });
});
