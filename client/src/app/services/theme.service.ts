import { DOCUMENT } from '@angular/common';
import { inject, Injectable, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly root = inject(DOCUMENT).documentElement;
  private readonly current = signal<Theme>(savedTheme());

  readonly theme = this.current.asReadonly();

  constructor() {
    this.apply();
  }

  use(theme: Theme): void {
    localStorage.setItem(STORAGE_KEY, theme);
    this.current.set(theme);
    this.apply();
  }

  restore(): void {
    this.current.set(savedTheme());
    this.apply();
  }

  // The styles in src/styles.scss switch on this attribute
  private apply(): void {
    this.root.setAttribute('data-theme', this.current());
  }
}

function savedTheme(): Theme {
  return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light';
}
