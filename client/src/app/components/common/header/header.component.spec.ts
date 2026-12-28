import { TestBed } from '@angular/core/testing';
import { HeaderComponent } from './header.component';
import { provideRouter } from '@angular/router';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { TranslocoService } from '@jsverse/transloco';
import { translocoTesting } from '../../../i18n/transloco-testing';
import { LanguageService } from '../../../services/language.service';
import { AuthService } from '../../../services/api/auth.service';
import { BreakpointObserver } from '@angular/cdk/layout';
import { of } from 'rxjs';

function configure() {
  TestBed.configureTestingModule({
    imports: [HeaderComponent, BrowserAnimationsModule, translocoTesting()],
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  });
}

describe('HeaderComponent - settings menu', () => {
  const currentTheme = () => document.documentElement.getAttribute('data-theme');

  beforeEach(() => {
    localStorage.clear();
    configure();
  });

  afterEach(() => localStorage.clear());

  async function openSettings() {
    const fixture = TestBed.createComponent(HeaderComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const menu = await loader.getHarness(MatMenuHarness.with({ selector: '.settings-button' }));
    return { fixture, menu };
  }

  it('offers the settings to a visitor who is not logged in', async () => {
    const { fixture, menu } = await openSettings();
    const button = (fixture.nativeElement as HTMLElement).querySelector('.settings-button');
    expect(button?.ariaLabel).toBe('Beállítások');

    await menu.open();
    const items = await Promise.all((await menu.getItems()).map((item) => item.getText()));

    expect(items).toEqual([
      expect.stringContaining('Nyelv'),
      expect.stringContaining('Megjelenés'),
    ]);
    expect(items[1]).toContain('Rendszer');
  });

  it('applies and saves a theme picked from the menu', async () => {
    const { menu } = await openSettings();

    await menu.clickItem({ text: /Megjelenés/ }, { text: /Sötét/ });

    expect(currentTheme()).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
  });

  it('marks the current theme in the submenu', async () => {
    localStorage.setItem('theme', 'light');
    const { menu } = await openSettings();

    await menu.open();
    const [themeItem] = await menu.getItems({ text: /Megjelenés/ });
    const themeMenu = await themeItem.getSubmenu();
    await themeMenu?.open();
    const checked = await Promise.all(
      ((await themeMenu?.getItems()) ?? []).map(async (item) =>
        (await item.host()).getAttribute('aria-checked'),
      ),
    );

    expect(checked).toEqual(['true', 'false', 'false']);
  });

  it('switches the language from the menu', async () => {
    const use = vi.spyOn(TestBed.inject(LanguageService), 'use');
    const { menu } = await openSettings();

    await menu.clickItem({ text: /Nyelv/ }, { text: /English/ });

    expect(use).toHaveBeenCalledWith('en');
  });
});

describe('HeaderComponent - main links', () => {
  it('shows the shared main links on wide screens', async () => {
    configure();
    const fixture = TestBed.createComponent(HeaderComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const labels = () =>
      Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.nav_links li a')).map(
        (a) => a.textContent?.trim(),
      );
    expect(labels()).toEqual(['Főoldal', 'Hírek', 'Összefoglalók', 'Eredmények']);

    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(labels()).toEqual(['Home', 'News', 'Reviews', 'Results']);
  });
});

describe('HeaderComponent - up to 1280px', () => {
  async function render(loggedIn: boolean) {
    TestBed.configureTestingModule({
      imports: [HeaderComponent, BrowserAnimationsModule, translocoTesting()],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: BreakpointObserver,
          useValue: {
            observe: (query: string | string[]) =>
              of({ matches: query === '(max-width: 1280px)', breakpoints: {} }),
          },
        },
        {
          provide: AuthService,
          useValue: { isLoggedIn: () => loggedIn, currentProfile: () => null, logout: vi.fn() },
        },
      ],
    });
    const fixture = TestBed.createComponent(HeaderComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    return { fixture, el, button: el.querySelector<HTMLButtonElement>('.drawer-button') };
  }

  it('shows one settings button that toggles the account menu', async () => {
    const { fixture, el, button } = await render(false);
    const toggled = vi.fn();
    fixture.componentInstance.toggleAccountMenu.subscribe(toggled);

    expect(button?.ariaLabel).toBe('Beállítások');
    expect(button?.textContent).toContain('settings');
    expect(el.querySelector('.settings-button, .auth-container')).toBeNull();

    button?.click();
    expect(toggled).toHaveBeenCalledTimes(1);

    expect(button?.getAttribute('aria-expanded')).toBe('false');
    fixture.componentRef.setInput('accountMenuOpen', true);
    fixture.detectChanges();
    expect(button?.getAttribute('aria-expanded')).toBe('true');
  });

  it('shows the avatar instead of the gear when logged in', async () => {
    const { button } = await render(true);

    expect(button?.ariaLabel).toBe('Felhasználó');
    expect(button?.querySelector('img.account-icon')).toBeTruthy();
    expect(button?.textContent).not.toContain('settings');
  });
});
