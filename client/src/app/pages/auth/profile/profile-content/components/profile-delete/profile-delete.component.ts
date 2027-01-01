import { Component, inject, Input } from '@angular/core';
import { UserProfileResponse } from '../../../../../../api/models';
import { MatCard } from '@angular/material/card';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../../../../../../components/dialogs/confirmdialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { MatCheckbox } from '@angular/material/checkbox';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../../../../services/api/auth.service';
import { NotificationService } from '../../../../../../services/notification.service';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'app-profile-delete',
  imports: [MatCard, MatButton, MatIcon, MatCheckbox, FormsModule, TranslocoDirective],
  templateUrl: './profile-delete.component.html',
  styleUrl: './profile-delete.component.scss',
})
export class ProfileDeleteComponent {
  private readonly dialog = inject(MatDialog);
  private readonly authService = inject(AuthService);
  private readonly transloco = inject(TranslocoService);

  @Input() userData: UserProfileResponse | null = null;
  isConfirmed = false;

  private readonly notification = inject(NotificationService);

  onDeleteAccount(): void {
    const dialogData: ConfirmDialogData = {
      title: this.transloco.translate('profile.delete.dialog.title'),
      message: this.transloco.translate('profile.delete.dialog.message'),
      confirmText: this.transloco.translate('profile.delete.submit'),
      cancelText: this.transloco.translate('common.cancel'),
    };

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: dialogData,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.authService.deleteProfile().subscribe({
          next: () => {
            this.notification.show(this.transloco.translate('profile.delete.success'));
          },
          error: (err) => {
            console.error(err);
          },
        });
      }
    });
  }
}
