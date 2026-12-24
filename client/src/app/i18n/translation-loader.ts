import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Translation, TranslocoLoader } from '@jsverse/transloco';
import { Observable } from 'rxjs';

const HUNGARIAN_ONLY_SCOPES = ['admin'];

@Injectable({
  providedIn: 'root',
})
export class TranslationLoader implements TranslocoLoader {
  private readonly http = inject(HttpClient);

  /** `path` is a language (`en`) or a scope with a language (`admin/en`). */
  getTranslation(path: string): Observable<Translation> {
    const [scope, language] = path.split('/');
    const file = language && HUNGARIAN_ONLY_SCOPES.includes(scope) ? `${scope}/hu` : path;
    return this.http.get<Translation>(`/i18n/${file}.json`);
  }
}
