import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { EmptyStateComponent } from './empty-state.component';

@Component({
  imports: [EmptyStateComponent],
  template: `
    <app-empty-state icon="inbox" text="Nincs adat">
      <button type="button">Új</button>
    </app-empty-state>
  `,
})
class HostComponent {}

describe('EmptyStateComponent', () => {
  it('shows the icon, the text and the projected action', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('mat-icon')?.textContent?.trim()).toBe('inbox');
    expect(el.querySelector('p')?.textContent?.trim()).toBe('Nincs adat');
    expect(el.querySelector('app-empty-state button')?.textContent).toBe('Új');
  });
});
