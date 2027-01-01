import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { TranslocoService } from '@jsverse/transloco';
import { of, throwError } from 'rxjs';

import { ProfileHeaderComponent } from './profile-header.component';
import { translocoTesting } from '../../../../i18n/transloco-testing';
import { AuthService } from '../../../../services/api/auth.service';
import { NotificationService } from '../../../../services/notification.service';

describe('ProfileHeaderComponent', () => {
  let component: ProfileHeaderComponent;
  let fixture: ComponentFixture<ProfileHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileHeaderComponent, translocoTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('confirms and reports a failed picture delete in the active language', () => {
    const open = vi
      .spyOn(TestBed.inject(MatDialog), 'open')
      .mockReturnValue({ afterClosed: () => of(true) } as MatDialogRef<unknown>);
    vi.spyOn(TestBed.inject(AuthService), 'deleteProfilePicture').mockReturnValue(
      throwError(() => ({ title: 'Szerverhiba', fieldErrors: {} })),
    );
    const show = vi.spyOn(TestBed.inject(NotificationService), 'show').mockReturnValue();
    TestBed.inject(TranslocoService).setActiveLang('en');

    component.deleteAvatar();

    expect(open.mock.calls[0][1]?.data).toEqual({
      title: 'Delete profile picture',
      message: 'Are you sure you want to delete your current profile picture?',
      confirmText: 'Yes',
      cancelText: 'No',
    });
    expect(show).toHaveBeenCalledWith('Your profile picture could not be deleted.');
  });
});
