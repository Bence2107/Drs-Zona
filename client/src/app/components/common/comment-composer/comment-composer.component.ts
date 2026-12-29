import { Component, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';
import { TranslocoDirective } from '@jsverse/transloco';
import { AutoResizeDirective } from '../../../directives/auto-resize.directive';

/** The avatar, textarea and send button used to write a comment or a reply. */
@Component({
  selector: 'app-comment-composer',
  imports: [FormsModule, MatIcon, AutoResizeDirective, TranslocoDirective],
  templateUrl: './comment-composer.component.html',
  styleUrl: './comment-composer.component.scss',
})
export class CommentComposerComponent {
  readonly text = model('');
  readonly avatarUrl = input.required<string>();
  readonly placeholder = input.required<string>();
  readonly error = input('');
  readonly submitting = input(false);
  /** Text next to the send icon; without it the button shows the icon only. */
  readonly submitLabel = input<string>();
  /** The new-comment form hides its buttons until something is typed; the reply form does not. */
  readonly actionsWhenEmpty = input(false);

  readonly submitted = output<void>();
  readonly cancelled = output<void>();
}
