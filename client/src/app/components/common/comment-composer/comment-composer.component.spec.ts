import { TestBed } from '@angular/core/testing';

import { CommentComposerComponent } from './comment-composer.component';
import { translocoTesting } from '../../../i18n/transloco-testing';

describe('CommentComposerComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [translocoTesting()] });
  });

  async function render(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(CommentComposerComponent);
    const all = { avatarUrl: 'a.jpg', placeholder: 'Írj hozzászólást...', ...inputs };
    for (const [name, value] of Object.entries(all)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('hides the buttons until something is typed, then sends', async () => {
    const { fixture, el } = await render({ submitLabel: 'Küldés' });
    const submitted = vi.fn();
    fixture.componentInstance.submitted.subscribe(submitted);

    expect(el.querySelector('.form-actions')).toBeNull();

    const textarea = el.querySelector('textarea')!;
    textarea.value = 'Szép verseny volt';
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.text()).toBe('Szép verseny volt');
    const submit = el.querySelector<HTMLButtonElement>('.submit-btn')!;
    expect(submit.textContent).toContain('Küldés');
    submit.click();
    expect(submitted).toHaveBeenCalledTimes(1);
  });

  it('can always show the buttons, with an icon-only send button disabled while empty', async () => {
    const { fixture, el } = await render({ actionsWhenEmpty: true });
    const cancelled = vi.fn();
    fixture.componentInstance.cancelled.subscribe(cancelled);

    const submit = el.querySelector<HTMLButtonElement>('.submit-btn')!;
    expect(submit.disabled).toBe(true);
    expect(submit.textContent?.trim()).toBe('send');

    el.querySelector<HTMLButtonElement>('.cancel-btn')!.click();
    expect(cancelled).toHaveBeenCalledTimes(1);
  });

  it('shows the error and blocks sending while submitting', async () => {
    const { el } = await render({ text: 'Valami', error: 'Túl hosszú', submitting: true });

    expect(el.querySelector('.comment-error')?.textContent).toContain('Túl hosszú');
    expect(el.querySelector<HTMLButtonElement>('.submit-btn')!.disabled).toBe(true);
  });
});
