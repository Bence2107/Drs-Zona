import { TestBed } from '@angular/core/testing';

import { SeriesFilterComponent } from './series-filter.component';
import { translocoTesting } from '../../../i18n/transloco-testing';

describe('SeriesFilterComponent', () => {
  it('shows a toggle per series and emits the picked one', async () => {
    TestBed.configureTestingModule({ imports: [translocoTesting()] });
    const fixture = TestBed.createComponent(SeriesFilterComponent);
    fixture.componentRef.setInput('series', [
      { id: 'f1', name: 'Formula 1' },
      { id: 'f2', name: 'Formula 2' },
    ]);
    fixture.componentRef.setInput('selectedId', 'f1');
    const picked = vi.fn();
    fixture.componentInstance.selectedIdChange.subscribe(picked);
    fixture.detectChanges();
    await fixture.whenStable();

    const toggles = (fixture.nativeElement as HTMLElement).querySelectorAll(
      'mat-button-toggle button',
    );
    (toggles[1] as HTMLButtonElement).click();

    expect(toggles.length).toBe(2);
    expect(picked).toHaveBeenCalledWith('f2');
  });
});
