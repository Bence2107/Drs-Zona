import { ModuleWithProviders } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';

import en from '../../../public/i18n/en.json';
import hu from '../../../public/i18n/hu.json';
import { LANGUAGES } from '../services/language.service';

// For specs only: serves the real translation files without HTTP, so templates render real text
export function translocoTesting(): ModuleWithProviders<TranslocoTestingModule> {
  return TranslocoTestingModule.forRoot({
    langs: { hu, en },
    translocoConfig: {
      availableLangs: [...LANGUAGES],
      defaultLang: 'hu',
      reRenderOnLangChange: true,
    },
    preloadLangs: true,
  });
}
