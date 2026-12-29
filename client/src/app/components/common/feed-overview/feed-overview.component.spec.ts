import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';

import { FeedOverviewComponent } from './feed-overview.component';
import { translocoTesting } from '../../../i18n/transloco-testing';

describe('FeedOverviewComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [translocoTesting()],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
  });

  async function render(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(FeedOverviewComponent);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const headings = (el: HTMLElement) =>
    Array.from(el.querySelectorAll('h2')).map((h) => h.textContent?.trim());

  it('uses the site-wide headings without a series', async () => {
    const el = await render({});

    expect(headings(el)).toEqual(['Aktuális Szavazások:', 'Friss hírek:']);
    expect(el.querySelector('app-loading-state')).toBeNull();
  });

  it('names the series in the headings and shows the overlay while refreshing', async () => {
    const el = await render({ seriesShortName: 'F1', refreshing: true });

    expect(headings(el)).toEqual(['Aktuális F1 szavazások:', 'Friss hírek (F1):']);
    expect(el.querySelector('app-loading-state')).not.toBeNull();
  });

  it('has English headings in English mode', async () => {
    TestBed.inject(TranslocoService).setActiveLang('en');

    expect(headings(await render({}))).toEqual(['Current polls:', 'Latest news:']);
    expect(headings(await render({ seriesShortName: 'F1' }))).toEqual([
      'Current F1 polls:',
      'Latest news (F1):',
    ]);
  });
});
