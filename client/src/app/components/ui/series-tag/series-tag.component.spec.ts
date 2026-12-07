import { TestBed } from '@angular/core/testing';

import { SeriesTagComponent } from './series-tag.component';

describe('SeriesTagComponent', () => {
  it('shows the tag and sets a lower-case colour class', async () => {
    const fixture = TestBed.createComponent(SeriesTagComponent);
    fixture.componentRef.setInput('tag', ' Nascar ');
    fixture.detectChanges();
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.textContent?.trim()).toBe('Nascar');
    expect(el.classList).toContain('tag-nascar');
  });
});
