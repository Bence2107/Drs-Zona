import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  CustomSnackbarComponent,
  SnackbarData,
} from '../components/ui/custom-snackbar/custom-snackbar.component';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private readonly snackBar = inject(MatSnackBar);

  show(message: string, actionLabel = 'Rendben'): void {
    this.snackBar.openFromComponent<CustomSnackbarComponent, SnackbarData>(
      CustomSnackbarComponent,
      {
        data: { message, actionLabel },
        duration: 3000,
        horizontalPosition: 'center',
      },
    );
  }
}
