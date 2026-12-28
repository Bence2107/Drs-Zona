import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AccountMenuComponent } from './account-menu.component';
import { AuthService } from '../../../services/api/auth.service';
import { translocoTesting } from '../../../i18n/transloco-testing';
import { LanguageService } from '../../../services/language.service';
import { ThemeService } from '../../../services/theme.service';

type Visitor = 'guest' | 'user' | 'author';

describe('AccountMenuComponent', () => {
  afterEach(() => localStorage.clear());

  async function render(visitor: Visitor) {
    const logout = vi.fn();
    TestBed.configureTestingModule({
      imports: [translocoTesting()],
      providers: [
        // The links navigate when clicked; a catch-all keeps that from failing a later test
        provideRouter([{ path: '**', children: [] }]),
        {
          provide: AuthService,
          useValue: {
            isLoggedIn: () => visitor !== 'guest',
            currentProfile: () =>
              visitor === 'guest'
                ? null
                : { username: 'tester', role: visitor === 'author' ? 'Author' : 'User' },
            logout,
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(AccountMenuComponent);
    const navigated = vi.fn();
    fixture.componentInstance.navigated.subscribe(navigated);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const row = (label: string) =>
      Array.from(el.querySelectorAll<HTMLElement>('.menu-row')).find((item) =>
        item.textContent?.includes(label),
      );
    return { fixture, el, row, navigated, logout };
  }

  it('offers only the settings to a guest', async () => {
    const { el, row } = await render('guest');

    expect(el.querySelector('.menu-title')?.textContent).toContain('Beállítások');
    expect(row('Magyar')).toBeTruthy();
    expect(row('Rendszer')).toBeTruthy();
    expect(row('Profilom')).toBeUndefined();
    expect(row('Kijelentkezés')).toBeUndefined();
  });

  it('shows the account entries to a user, but Cikkeim only to an author', async () => {
    const user = await render('user');
    expect(user.el.querySelector('.account-name')?.textContent).toContain('tester');
    expect(user.row('Profilom')?.getAttribute('href')).toBe('/profile');
    expect(user.row('Kijelentkezés')).toBeTruthy();
    expect(user.row('Cikkeim')).toBeUndefined();
    TestBed.resetTestingModule();

    const author = await render('author');
    expect(author.row('Cikkeim')?.getAttribute('href')).toBe('/my-articles');
  });

  it('reports the links and the logout, so the drawer can close', async () => {
    const { row, navigated, logout } = await render('author');

    row('Profilom')?.click();
    row('Cikkeim')?.click();
    row('Kijelentkezés')?.click();

    expect(logout).toHaveBeenCalledTimes(1);
    expect(navigated).toHaveBeenCalledTimes(3);
  });

  it('applies the settings and stays open', async () => {
    const { fixture, row, navigated } = await render('guest');
    const setLanguage = vi.spyOn(TestBed.inject(LanguageService), 'use');
    const setTheme = vi.spyOn(TestBed.inject(ThemeService), 'use');
    expect(row('Rendszer')?.getAttribute('aria-pressed')).toBe('true');

    row('English')?.click();
    row('Sötét')?.click();
    fixture.detectChanges();

    expect(setLanguage).toHaveBeenCalledWith('en');
    expect(setTheme).toHaveBeenCalledWith('dark');
    expect(row('Sötét')?.getAttribute('aria-pressed')).toBe('true');
    expect(navigated).not.toHaveBeenCalled();
  });
});
