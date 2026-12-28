import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslocoService } from '@jsverse/transloco';

import { ConfirmDialogComponent } from './confirm-dialog.component';
import { translocoTesting } from '../../../i18n/transloco-testing';

describe('ConfirmdialogComponent', () => {
  let component: ConfirmDialogComponent;
  let fixture: ComponentFixture<ConfirmDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent, translocoTesting()],
      providers: [
        {
          provide: MatDialogRef,
          useValue: {
            close: vi.fn().mockName('MatDialogRef.close'),
          },
        },
        { provide: MAT_DIALOG_DATA, useValue: { title: 'Title', message: 'Message' } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('labels its buttons in the active language unless told otherwise', () => {
    const labels = () =>
      Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button')).map((b) =>
        b.textContent?.trim(),
      );
    expect(labels()).toEqual(['Mégse', 'Törlés']);

    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();

    expect(labels()).toEqual(['Cancel', 'Delete']);
  });
});
