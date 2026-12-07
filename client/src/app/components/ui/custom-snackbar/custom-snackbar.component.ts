import { Component, inject } from '@angular/core';
import { MatSnackBarRef, MAT_SNACK_BAR_DATA } from '@angular/material/snack-bar';
import { MatButton } from '@angular/material/button';

export interface SnackbarData {
  message: string;
  actionLabel: string;
}

@Component({
  selector: 'app-custom-snackbar',
  imports: [MatButton],
  templateUrl: './custom-snackbar.component.html',
  styleUrl: './custom-snackbar.component.scss',
})
export class CustomSnackbarComponent {
  private readonly snackBarRef = inject<MatSnackBarRef<CustomSnackbarComponent>>(MatSnackBarRef);
  readonly data = inject<SnackbarData>(MAT_SNACK_BAR_DATA);

  dismiss() {
    this.snackBarRef.dismiss();
  }
}
