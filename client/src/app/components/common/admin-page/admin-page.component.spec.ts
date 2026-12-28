import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AdminPageComponent } from './admin-page.component';
import { translocoTesting } from '../../../i18n/transloco-testing';

@Component({
  imports: [AdminPageComponent],
  template: `
    <app-admin-page
      title="Pilóták"
      [loading]="loading()"
      [empty]="empty()"
      loadingLabel="Betöltés..."
      emptyIcon="person_off"
      emptyText="Nincs adat."
    >
      <span filters class="filter">szűrő</span>
      <p class="content">tartalom</p>
    </app-admin-page>
  `,
})
class HostComponent {
  readonly loading = signal(false);
  readonly empty = signal(false);
}

describe('AdminPageComponent', () => {
  async function render(loading: boolean, empty: boolean) {
    TestBed.configureTestingModule({
      imports: [translocoTesting()],
      providers: [provideRouter([])],
    });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.loading.set(loading);
    fixture.componentInstance.empty.set(empty);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the header, filters and content when there is data', async () => {
    const el = await render(false, false);

    expect(el.querySelector('.page-title')?.textContent).toContain('Pilóták');
    expect(el.querySelector('.filter')).not.toBeNull();
    expect(el.querySelector('.content')).not.toBeNull();
    expect(el.querySelector('app-loading-state')).toBeNull();
    expect(el.querySelector('app-empty-state')).toBeNull();
  });

  it('shows the loading state on the first load', async () => {
    const el = await render(true, true);

    expect(el.querySelector('app-loading-state')).not.toBeNull();
    expect(el.querySelector('app-empty-state')).toBeNull();
  });

  it('shows the empty state when nothing was found', async () => {
    const el = await render(false, true);

    expect(el.querySelector('app-empty-state')?.textContent).toContain('Nincs adat.');
    expect(el.querySelector('app-loading-state')).toBeNull();
  });
});
