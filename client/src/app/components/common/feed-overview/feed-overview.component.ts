import { Component, input, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { PollListComponent } from '../polls-list/polls-list.component';
import { RecentNewsComponent } from '../recent-news-list/recent-news.component';
import { LoadingStateComponent } from '../../ui/loading-state/loading-state.component';
import { PollListDto } from '../../../api/models/poll-list-dto';
import { ArticleListDto } from '../../../api/models/article-list-dto';

/** Active polls and recent news, for the whole site (home) or one series (serie page). */
@Component({
  selector: 'app-feed-overview',
  imports: [PollListComponent, RecentNewsComponent, LoadingStateComponent, TranslocoDirective],
  templateUrl: './feed-overview.component.html',
  styleUrl: './feed-overview.component.scss',
  // The refresh overlay covers this element, see the global .loading-host.
  host: { class: 'loading-host' },
})
export class FeedOverviewComponent {
  readonly polls = input<PollListDto[]>([]);
  readonly articles = input<ArticleListDto[]>([]);
  readonly seriesShortName = input<string>();
  /** Shows a loading overlay over the current content while it is fetched again. */
  readonly refreshing = input(false);

  readonly pollChanged = output<void>();
}
