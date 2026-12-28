import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PageHeaderComponent } from './page-header.component';
import { translocoTesting } from '../../../i18n/transloco-testing';

@Component({
  imports: [PageHeaderComponent],
  template: `
    <app-page-header title="Pilóták" [subtitle]="subtitle()" [backLink]="backLink()">
      <button actions type="button">Szerkesztés</button>
    </app-page-header>
  `,
})
class HostComponent {
  readonly subtitle = signal<string | undefined>(undefined);
  readonly backLink = signal<string | unknown[] | undefined>(undefined);
}

describe('PageHeaderComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [translocoTesting()],
      providers: [provideRouter([])],
    });
  });

  it('shows the title and the projected actions without a back button by default', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('.page-title')?.textContent).toBe('Pilóták');
    expect(el.querySelector('.page-subtitle')).toBeNull();
    expect(el.querySelector('a')).toBeNull();
    expect(el.querySelector('button[actions]')?.textContent).toBe('Szerkesztés');
  });

  it('shows the subtitle and links the back button to the given route', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.subtitle.set('F1');
    fixture.componentInstance.backLink.set(['/admin/results/entry', 'gp-1']);
    fixture.detectChanges();
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('.page-subtitle')?.textContent).toBe('F1');
    expect(el.querySelector('a')?.getAttribute('href')).toBe('/admin/results/entry/gp-1');
    expect(el.querySelector('a')?.ariaLabel).toBe('Vissza');
  });
});
