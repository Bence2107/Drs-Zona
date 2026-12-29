import { Component, inject, Input } from '@angular/core';
import { MatCard } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { AuthService } from '../../../../services/api/auth.service';
import { UserProfileResponse } from '../../../../api/models/user-profile-response';
import { MatTooltip } from '@angular/material/tooltip';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { ConfirmDialogComponent } from '../../../../components/dialogs/confirmdialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { NotificationService } from '../../../../services/notification.service';
import { DEFAULT_AVATAR } from '../../../../shared/avatar';

@Component({
  selector: 'app-profile-header',
  standalone: true,
  imports: [MatCard, MatIcon, MatTooltip, MatMenuTrigger, MatMenu, MatMenuItem],
  templateUrl: './profile-header.component.html',
  styleUrl: './profile-header.component.scss',
})
export class ProfileHeaderComponent {
  private readonly authService = inject(AuthService);
  private readonly dialog = inject(MatDialog);

  @Input() userData: UserProfileResponse | null = null;
  @Input() avatarUrl: string | null = null;

  private readonly notification = inject(NotificationService);

  get hasAvatar(): boolean {
    return this.avatarUrl !== DEFAULT_AVATAR;
  }

  updateAvatar(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];

      this.authService.updateProfilePicture(file).subscribe({
        next: () => {
          this.notification.show('Profilkép sikeresen feltöltve');
        },
        error: () => {
          this.notification.show('Hiba a feltöltésnél.');
        },
      });
    }
  }

  deleteAvatar(): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Profilkép törlése',
        message: 'Biztosan törölni szeretnéd a jelenlegi profilképedet?',
        confirmText: 'Igen',
        cancelText: 'Nem',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.authService.deleteProfilePicture().subscribe({
          next: () => {
            this.notification.show('Profilkép sikeresen törölve');
          },
          error: (err) => {
            this.notification.show('Profilkép törlése sikertelen:' + err);
          },
        });
      }
    });
  }
}
