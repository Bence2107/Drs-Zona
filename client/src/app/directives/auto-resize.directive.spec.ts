import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AutoResizeDirective } from './auto-resize.directive';

@Component({
  imports: [AutoResizeDirective],
  template: '<textarea appAutoResize rows="1"></textarea>',
})
class HostComponent {}

describe('AutoResizeDirective', () => {
  it('sets the height to the content height on input', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const textarea = (fixture.nativeElement as HTMLElement).querySelector('textarea')!;
    // jsdom does no layout, so the content height is stubbed.
    Object.defineProperty(textarea, 'scrollHeight', { value: 72 });

    textarea.dispatchEvent(new Event('input'));

    expect(textarea.style.height).toBe('72px');
  });
});
