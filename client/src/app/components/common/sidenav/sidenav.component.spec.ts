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
  async function render(inputs: { mobileOverlay?: boolean; smallScreen?: boolean }) {
    TestBed.configureTestingModule({
      imports: [translocoTesting()],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        {
          provide: SeriesService,
          useValue: { getSeriesList: () => of([{ id: '1', shortName: 'F1' }]) },
        },
        {
          provide: AuthService,
          useValue: { isLoggedIn: () => false, currentProfile: () => null, logout: vi.fn() },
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
    const texts = () => Array.from(el.querySelectorAll('li a')).map((a) => a.textContent?.trim());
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

    expect(texts()).toContain('Log in');
    expect(el.textContent).toContain('CATEGORIES');
    expect(el.textContent).toContain('OFFICIAL SITES');
  });
});
