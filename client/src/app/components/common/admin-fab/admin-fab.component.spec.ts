import { TestBed } from '@angular/core/testing';

import { AdminFabComponent } from './admin-fab.component';

describe('AdminFabComponent', () => {
  it('shows the icon and emits when pressed', async () => {
    const fixture = TestBed.createComponent(AdminFabComponent);
    fixture.componentRef.setInput('tooltip', 'Új versenyző');
    fixture.componentRef.setInput('icon', 'person_add');
    const pressed = vi.fn();
    fixture.componentInstance.pressed.subscribe(pressed);
    fixture.detectChanges();
    await fixture.whenStable();

    const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
    button.click();

    expect(button.textContent).toContain('person_add');
    expect(pressed).toHaveBeenCalledTimes(1);
  });
});
