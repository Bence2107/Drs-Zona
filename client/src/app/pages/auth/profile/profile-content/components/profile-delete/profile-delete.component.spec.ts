import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';

import { ProfileDeleteComponent } from './profile-delete.component';
import { translocoTesting } from '../../../../../../i18n/transloco-testing';

describe('ProfileDeleteComponent', () => {
  let component: ProfileDeleteComponent;
  let fixture: ComponentFixture<ProfileDeleteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileDeleteComponent, translocoTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileDeleteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the warning and the confirmation in the active language', () => {
    const open = vi
      .spyOn(TestBed.inject(MatDialog), 'open')
      .mockReturnValue({ afterClosed: () => of(false) } as MatDialogRef<unknown>);
    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Danger zone');
    expect(text).not.toMatch(/[áéíóöőúüű]/i);

    component.onDeleteAccount();

    expect(open.mock.calls[0][1]?.data).toEqual({
      title: 'Delete profile',
      message:
        'Are you sure you want to delete your profile? This is permanent and cannot be undone.',
      confirmText: 'Permanently delete profile',
      cancelText: 'Cancel',
    });
  });
});
