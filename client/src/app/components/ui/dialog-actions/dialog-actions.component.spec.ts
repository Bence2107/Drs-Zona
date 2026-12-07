import { TestBed } from '@angular/core/testing';

import { DialogActionsComponent } from './dialog-actions.component';

describe('DialogActionsComponent', () => {
  async function render(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(DialogActionsComponent);
    for (const [name, value] of Object.entries({ submitLabel: 'Mentés', ...inputs })) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
    await fixture.whenStable();
    const [cancel, submit] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button'),
    );
    return { fixture, cancel, submit };
  }

  it('emits cancelled and submitted', async () => {
    const { fixture, cancel, submit } = await render({ submitIcon: 'save' });
    const cancelled = vi.fn();
    const submitted = vi.fn();
    fixture.componentInstance.cancelled.subscribe(cancelled);
    fixture.componentInstance.submitted.subscribe(submitted);

    cancel.click();
    submit.click();

    expect(cancel.textContent?.trim()).toBe('Mégse');
    expect(submit.textContent).toContain('save');
    expect(cancelled).toHaveBeenCalledTimes(1);
    expect(submitted).toHaveBeenCalledTimes(1);
  });

  it('shows the busy label and disables submit while submitting', async () => {
    const { submit } = await render({ submitting: true, busyLabel: 'Létrehozás...' });

    expect(submit.textContent?.trim()).toBe('Létrehozás...');
    expect(submit.disabled).toBe(true);
  });

  it('disables submit when told to', async () => {
    const { submit } = await render({ disabled: true });

    expect(submit.textContent?.trim()).toBe('Mentés');
    expect(submit.disabled).toBe(true);
  });
});
