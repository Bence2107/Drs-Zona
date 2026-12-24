import { TestBed } from '@angular/core/testing';

import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  const currentTheme = () => document.documentElement.getAttribute('data-theme');

  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('starts light when nothing is saved', () => {
    const service = TestBed.inject(ThemeService);

    expect(service.theme()).toBe('light');
    expect(currentTheme()).toBe('light');
  });

  it('applies a saved dark theme', () => {
    localStorage.setItem('theme', 'dark');

    expect(TestBed.inject(ThemeService).theme()).toBe('dark');
    expect(currentTheme()).toBe('dark');
  });

  it('switches, applies and saves the theme', () => {
    const service = TestBed.inject(ThemeService);

    service.use('dark');

    expect(service.theme()).toBe('dark');
    expect(currentTheme()).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
  });

  it('reads the saved theme again on restore', () => {
    const service = TestBed.inject(ThemeService);
    localStorage.setItem('theme', 'dark');

    service.restore();

    expect(service.theme()).toBe('dark');
    expect(currentTheme()).toBe('dark');
  });
});
