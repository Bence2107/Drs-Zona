import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconAnchor } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'app-page-header',
  imports: [RouterLink, MatIconAnchor, MatIcon, MatTooltip, TranslocoDirective],
  templateUrl: './page-header.component.html',
  styleUrl: './page-header.component.scss',
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string | null | undefined>();
  /** Router commands for the back button; no back button when unset. */
  readonly backLink = input<string | readonly unknown[] | undefined>();
}
