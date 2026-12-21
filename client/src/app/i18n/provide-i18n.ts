import { DOCUMENT } from '@angular/common';
import {
  effect,
  EnvironmentProviders,
  inject,
  isDevMode,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import { provideTransloco, TranslocoService } from '@jsverse/transloco';
import { catchError, map, Observable, of } from 'rxjs';
import { Language, LANGUAGES, LanguageService } from '../services/language.service';
import { TranslationLoader } from './translation-loader';

export function provideI18n(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideTransloco({
      config: {
        availableLangs: [...LANGUAGES],
        defaultLang: 'hu',
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
      },
      loader: TranslationLoader,
    }),
    // Holds back the first render until the texts are there, otherwise raw keys flash
    provideAppInitializer(followLanguage),
  ]);
}

function followLanguage(): Observable<void> {
  const transloco = inject(TranslocoService);
  const languageService = inject(LanguageService);
  const root = inject(DOCUMENT).documentElement;

  const activate = (language: Language): Observable<void> =>
    transloco.load(language).pipe(
      map(() => {
        // A slow file must not undo a newer choice
        if (languageService.language() === language) transloco.setActiveLang(language);
      }),
      // The app is still usable without its translations, so a failed load must not stop it from starting
      catchError((error) => {
        console.error(error);
        return of(undefined);
      }),
    );

  effect((onCleanup) => {
    const language = languageService.language();
    root.lang = language;
    const subscription = activate(language).subscribe();
    onCleanup(() => subscription.unsubscribe());
  });

  return activate(languageService.language());
}
