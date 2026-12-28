import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of } from 'rxjs';

import { SidenavComponent } from './sidenav.component';
import { AuthService } from '../../../services/api/auth.service';
import { SeriesService } from '../../../services/api/series.service';
import { TranslocoService } from '@jsverse/transloco';
import { translocoTesting } from '../../../i18n/transloco-testing';

describe('SidenavComponent', () => {
  afterEach(() => localStorage.clear());

  async function render(
    inputs: { mobileOverlay?: boolean; smallScreen?: boolean },
    loggedIn = false,
  ) {
    TestBed.configureTestingModule({
      imports: [translocoTesting()],
      providers: [
        // The links navigate when clicked; a catch-all keeps that from failing a later test
        provideRouter([{ path: '**', children: [] }]),
        provideNoopAnimations(),
        {
          provide: SeriesService,
          useValue: { getSeriesList: () => of([{ id: '1', shortName: 'F1' }]) },
        },
        {
          provide: AuthService,
          useValue: { isLoggedIn: () => loggedIn, currentProfile: () => null, logout: vi.fn() },
        },
      ],
    });
    const fixture = TestBed.createComponent(SidenavComponent);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    // Icon ligatures are text too; leave them out so labels compare as shown
    const texts = () =>
      Array.from(el.querySelectorAll('li a')).map((a) =>
        Array.from(a.childNodes)
          .filter((node) => node.nodeName !== 'MAT-ICON')
          .map((node) => node.textContent)
          .join('')
          .trim(),
      );
    return { fixture, el, texts };
  }

  it('shows the series and official sites, but not the main links on wide screens', async () => {
    const { texts } = await render({});

    expect(texts()).toContain('F1');
    expect(texts()).toContain('F1®');
    expect(texts()).not.toContain('Főoldal');
  });

  it('shows the main links in the overlay menu and reports a choice', async () => {
    const { fixture, el, texts } = await render({ mobileOverlay: true, smallScreen: true });
    const navigated = vi.fn();
    fixture.componentInstance.navigated.subscribe(navigated);

    for (const label of ['Főoldal', 'Hírek', 'Összefoglalók', 'Eredmények']) {
      expect(texts()).toContain(label);
    }
    expect(texts()).toContain('Bejelentkezés');
    el.querySelector<HTMLElement>('li')!.click();

    expect(navigated).toHaveBeenCalledTimes(1);
  });

  it('switches its texts to English', async () => {
    const { fixture, el, texts } = await render({ mobileOverlay: true, smallScreen: true });

    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(texts()).toEqual(
      expect.arrayContaining(['Home', 'News', 'Reviews', 'Results', 'Log in']),
    );
    expect(el.textContent).toContain('CATEGORIES');
    expect(el.textContent).toContain('OFFICIAL SITES');
  });

  it('offers the login on narrow screens only when logged out, and reports a tap', async () => {
    const { fixture, el, texts } = await render({ smallScreen: true });
    const navigated = vi.fn();
    fixture.componentInstance.navigated.subscribe(navigated);
    const login = Array.from(el.querySelectorAll<HTMLAnchorElement>('li a')).find((a) =>
      a.textContent?.includes('Bejelentkezés'),
    );
    expect(login?.getAttribute('href')).toBe('/auth');
    expect(texts()).toContain('Bejelentkezés');

    login?.click();

    expect(navigated).toHaveBeenCalledTimes(1);
    TestBed.resetTestingModule();
    const loggedIn = await render({ smallScreen: true }, true);
    expect(loggedIn.texts()).not.toContain('Bejelentkezés');
  });

  it('leaves the account entries and settings to the account menu', async () => {
    const { el } = await render({ mobileOverlay: true, smallScreen: true }, true);

    expect(el.querySelector('app-account-menu')).toBeNull();
    expect(el.textContent).not.toContain('Profilom');
    expect(el.textContent).not.toContain('Beállítások');
  });
});
