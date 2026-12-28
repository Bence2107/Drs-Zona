import { BreakpointObserver } from '@angular/cdk/layout';
import { DOCUMENT } from '@angular/common';
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

export const THEMES = ['light', 'dark', 'system'] as const;
export type ThemePreference = (typeof THEMES)[number];
export type Theme = Exclude<ThemePreference, 'system'>;

const STORAGE_KEY = 'theme';
const DARK_SCHEME = '(prefers-color-scheme: dark)';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly current = signal<ThemePreference>(savedPreference());
  private readonly systemDark = toSignal(
    inject(BreakpointObserver)
      .observe(DARK_SCHEME)
      .pipe(map((state) => state.matches)),
    { initialValue: false },
  );

  readonly preference = this.current.asReadonly();
  readonly theme = computed<Theme>(() => {
    const preference = this.current();
    if (preference !== 'system') return preference;
    return this.systemDark() ? 'dark' : 'light';
  });

  constructor() {
    const root = inject(DOCUMENT).documentElement;
    // Holds the resolved theme, never 'system': src/styles.scss and some components switch on it
    effect(() => root.setAttribute('data-theme', this.theme()));
  }

  use(preference: ThemePreference): void {
    localStorage.setItem(STORAGE_KEY, preference);
    this.current.set(preference);
  }
}

// Keeps the 'light' and 'dark' values saved before 'system' existed
function savedPreference(): ThemePreference {
  const saved = localStorage.getItem(STORAGE_KEY);
  return THEMES.find((theme) => theme === saved) ?? 'system';
}
