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

@Component({
  selector: 'app-profile-delete',
  imports: [MatCard, MatButton, MatIcon, MatCheckbox, FormsModule],
  templateUrl: './profile-delete.component.html',
  styleUrl: './profile-delete.component.scss',
})
export class ProfileDeleteComponent {
  private readonly dialog = inject(MatDialog);
  private readonly authService = inject(AuthService);

  @Input() userData: UserProfileResponse | null = null;
  isConfirmed = false;

  private readonly notification = inject(NotificationService);

  onDeleteAccount(): void {
    const dialogData: ConfirmDialogData = {
      title: 'Profil törlése',
      message:
        'Biztosan törölni szeretnéd a profilodat? Ez a folyamat végleges és nem vonható vissza.',
      confirmText: 'Profil végleges törlése',
      cancelText: 'Mégse',
    };

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: dialogData,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.authService.deleteProfile().subscribe({
          next: () => {
            this.notification.show('Profil sikeresen törölve');
          },
          error: (err) => {
            console.error(err);
          },
        });
      }
    });
  }
}
