import { Component, input } from '@angular/core';
import { PageHeaderComponent } from '../../ui/page-header/page-header.component';
import { LoadingStateComponent } from '../../ui/loading-state/loading-state.component';
import { EmptyStateComponent } from '../../ui/empty-state/empty-state.component';

/**
 * Shell of the admin list pages: header, filters, and the first-load or empty state.
 * The page projects its own content and keeps it behind its own `@if`, because projected
 * content is evaluated even when it is not shown.
 */
@Component({
  selector: 'app-admin-page',
  imports: [PageHeaderComponent, LoadingStateComponent, EmptyStateComponent],
  templateUrl: './admin-page.component.html',
  styleUrl: './admin-page.component.scss',
})
export class AdminPageComponent {
  readonly title = input.required<string>();
  readonly backLink = input('/results');

  readonly loading = input(false);
  readonly empty = input(false);
  readonly loadingLabel = input.required<string>();
  readonly emptyIcon = input.required<string>();
  readonly emptyText = input.required<string>();
}
