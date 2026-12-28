import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';

import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let systemScheme: BehaviorSubject<BreakpointState>;

  const currentTheme = () => document.documentElement.getAttribute('data-theme');
  const systemIsDark = (matches: boolean) => systemScheme.next({ matches, breakpoints: {} });

  beforeEach(() => {
    localStorage.clear();
    systemScheme = new BehaviorSubject<BreakpointState>({ matches: false, breakpoints: {} });
    TestBed.configureTestingModule({
      providers: [{ provide: BreakpointObserver, useValue: { observe: () => systemScheme } }],
    });
  });

  afterEach(() => localStorage.clear());

  function create(): ThemeService {
    const service = TestBed.inject(ThemeService);
    TestBed.tick();
    return service;
  }

  it('follows the system when nothing is saved', () => {
    systemIsDark(true);

    const service = create();

    expect(service.preference()).toBe('system');
    expect(service.theme()).toBe('dark');
    expect(currentTheme()).toBe('dark');
  });

  it.each(['light', 'dark'] as const)('keeps a %s theme saved before the update', (saved) => {
    localStorage.setItem('theme', saved);
    systemIsDark(saved === 'light');

    const service = create();

    expect(service.preference()).toBe(saved);
    expect(currentTheme()).toBe(saved);
  });

  it('treats an unknown saved value as system', () => {
    localStorage.setItem('theme', 'purple');

    expect(create().preference()).toBe('system');
    expect(currentTheme()).toBe('light');
  });

  it('switches with the system while system is chosen', () => {
    create();

    systemIsDark(true);
    TestBed.tick();
    expect(currentTheme()).toBe('dark');

    systemIsDark(false);
    TestBed.tick();
    expect(currentTheme()).toBe('light');
  });

  it('ignores the system once a theme is picked', () => {
    const service = create();

    service.use('dark');
    systemIsDark(false);
    TestBed.tick();

    expect(currentTheme()).toBe('dark');
  });

  it('applies and saves a choice, system included', () => {
    const service = create();

    service.use('dark');
    TestBed.tick();
    expect(currentTheme()).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');

    service.use('system');
    TestBed.tick();
    expect(service.preference()).toBe('system');
    expect(currentTheme()).toBe('light');
    expect(localStorage.getItem('theme')).toBe('system');
  });
});
