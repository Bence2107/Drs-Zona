import { TestBed } from '@angular/core/testing';

import { LanguageService } from './language.service';

describe('LanguageService', () => {
  beforeEach(() => localStorage.clear());

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  function create(browserLanguage: string): LanguageService {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue(browserLanguage);
    return TestBed.inject(LanguageService);
  }

  it.each([
    ['hu', 'hu'],
    ['hu-HU', 'hu'],
    ['en-US', 'en'],
    ['de', 'en'],
  ])('a first visit with a %s browser gets %s', (browserLanguage, expected) => {
    expect(create(browserLanguage).language()).toBe(expected);
    expect(localStorage.getItem('language')).toBeNull();
  });

  it.each([
    ['en', 'hu-HU'],
    ['hu', 'en-US'],
  ])('a saved %s beats a %s browser', (saved, browserLanguage) => {
    localStorage.setItem('language', saved);

    expect(create(browserLanguage).language()).toBe(saved);
  });

  it('ignores a saved value that is not a supported language', () => {
    localStorage.setItem('language', 'de');

    expect(create('hu-HU').language()).toBe('hu');
  });

  it('switches and saves the language', () => {
    const service = create('hu-HU');
    expect(service.locale()).toBe('hu-HU');

    service.use('en');

    expect(service.language()).toBe('en');
    expect(service.locale()).toBe('en-GB');
    expect(localStorage.getItem('language')).toBe('en');
  });
});
