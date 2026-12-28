import { Component, EventEmitter, input, Output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'app-error-display',
  imports: [MatButton, MatIcon, TranslocoDirective],
  templateUrl: './error-display.component.html',
  styleUrl: './error-display.component.scss',
})
export class ErrorDisplayComponent {
  /** Both say that the server is unavailable when unset. */
  readonly title = input<string>();
  readonly message = input<string>();
  @Output() retry = new EventEmitter<void>();

  onRetry() {
    window.location.reload();
    this.retry.emit();
  }
}
