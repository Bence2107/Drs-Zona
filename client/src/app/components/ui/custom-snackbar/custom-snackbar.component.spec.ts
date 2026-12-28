import { TestBed } from '@angular/core/testing';
import { MAT_SNACK_BAR_DATA, MatSnackBarRef } from '@angular/material/snack-bar';

import { TranslocoService } from '@jsverse/transloco';

import { CustomSnackbarComponent, SnackbarData } from './custom-snackbar.component';
import { translocoTesting } from '../../../i18n/transloco-testing';

describe('CustomSnackbarComponent', () => {
  function render(data: SnackbarData) {
    TestBed.configureTestingModule({
      imports: [CustomSnackbarComponent, translocoTesting()],
      providers: [
        {
          provide: MatSnackBarRef,
          useValue: {
            dismiss: vi.fn().mockName('MatSnackBarRef.dismiss'),
          },
        },
        { provide: MAT_SNACK_BAR_DATA, useValue: data },
      ],
    });
    const fixture = TestBed.createComponent(CustomSnackbarComponent);
    fixture.detectChanges();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button');
    return { fixture, label: () => button?.textContent?.trim() };
  }

  it('shows the given action label', () => {
    const { fixture, label } = render({ message: 'Message', actionLabel: 'Bezár' });

    expect(fixture.nativeElement.textContent).toContain('Message');
    expect(label()).toBe('Bezár');
  });

  it('falls back to a translated action label', () => {
    const { fixture, label } = render({ message: 'Message' });
    expect(label()).toBe('Rendben');

    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();

    expect(label()).toBe('OK');
  });
});
