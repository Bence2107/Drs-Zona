import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';

import { SessionPickerComponent } from './session-picker.component';

@Component({
  imports: [SessionPickerComponent],
  template: `
    <app-session-picker
      label="Session:"
      [sessions]="['Időmérő', 'Futam']"
      selected="Futam"
      (selectedChange)="picked = $event"
    >
      <button class="extra">Új session</button>
    </app-session-picker>
  `,
})
class HostComponent {
  picked = '';
}

describe('SessionPickerComponent', () => {
  it('marks the selected chip, projects extra content and reports a pick', async () => {
    TestBed.configureTestingModule({ providers: [provideNoopAnimations()] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const chips = Array.from(el.querySelectorAll<HTMLButtonElement>('.session-chips button'));

    expect(el.querySelector('.session-label')?.textContent).toBe('Session:');
    expect(chips.map((c) => c.textContent?.trim())).toEqual(['Időmérő', 'Futam']);
    expect(chips[1].classList).toContain('active-session');
    expect(el.querySelector('.session-bar .extra')).not.toBeNull();

    chips[0].click();

    expect(fixture.componentInstance.picked).toBe('Időmérő');
  });
});
