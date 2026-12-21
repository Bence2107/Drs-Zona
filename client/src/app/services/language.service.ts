import { registerLocaleData } from '@angular/common';
import localeEnGb from '@angular/common/locales/en-GB';
import localeHu from '@angular/common/locales/hu';
import { computed, Injectable, signal } from '@angular/core';

registerLocaleData(localeHu);
registerLocaleData(localeEnGb);

export const LANGUAGES = ['hu', 'en'] as const;
export type Language = (typeof LANGUAGES)[number];

const STORAGE_KEY = 'language';

const LOCALES: Record<Language, string> = {
  hu: 'hu-HU',
  en: 'en-GB',
};

@Injectable({
  providedIn: 'root',
})
export class LanguageService {
  private readonly current = signal<Language>(initialLanguage());

  readonly language = this.current.asReadonly();
  readonly locale = computed(() => LOCALES[this.current()]);

  use(language: Language): void {
    localStorage.setItem(STORAGE_KEY, language);
    this.current.set(language);
  }
}

// A detected language is not saved, so it keeps following the browser until the user picks one
function initialLanguage(): Language {
  const saved = localStorage.getItem(STORAGE_KEY);
  const known = LANGUAGES.find((language) => language === saved);
  return known ?? (/^hu\b/i.test(navigator.language) ? 'hu' : 'en');
}
