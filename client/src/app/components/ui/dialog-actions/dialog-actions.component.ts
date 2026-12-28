import { Component, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatDialogActions } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { TranslocoDirective } from '@jsverse/transloco';

/** The cancel and submit buttons at the bottom of a form dialog. */
@Component({
  selector: 'app-dialog-actions',
  imports: [MatDialogActions, MatButton, MatIcon, TranslocoDirective],
  template: `
    <mat-dialog-actions align="end" *transloco="let t">
      <button mat-button (click)="cancelled.emit()">{{ t('common.cancel') }}</button>
      <button mat-flat-button (click)="submitted.emit()" [disabled]="disabled() || submitting()">
        @if (submitIcon(); as icon) {
          <mat-icon>{{ icon }}</mat-icon>
        }
        {{ submitting() ? (busyLabel() ?? t('common.saving')) : submitLabel() }}
      </button>
    </mat-dialog-actions>
  `,
  // The dialog lays out title, content and actions as flex items; this wrapper must not be one.
  styles: ':host { display: contents; }',
})
export class DialogActionsComponent {
  readonly submitLabel = input.required<string>();
  readonly submitIcon = input<string>();
  /** "Saving..." when unset. */
  readonly busyLabel = input<string>();
  readonly submitting = input(false);
  readonly disabled = input(false);

  readonly submitted = output<void>();
  readonly cancelled = output<void>();
}
