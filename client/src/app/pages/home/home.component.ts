import { Component, OnInit, inject } from '@angular/core';
import {
  MatCard,
  MatCardContent,
  MatCardHeader,
  MatCardImage,
  MatCardTitle,
} from '@angular/material/card';
import { TranslocoDirective } from '@jsverse/transloco';
import { ArticleService } from '../../services/api/article.service';
import { PollService } from '../../services/api/poll.service';
import { forkJoin } from 'rxjs';
import { ArticleListDto } from '../../api/models/article-list-dto';
import { PollListDto } from '../../api/models/poll-list-dto';
import { ErrorDisplayComponent } from '../../components/ui/error-display/error-display.component';
import { LoadingStateComponent } from '../../components/ui/loading-state/loading-state.component';
import { ImagePreloadService } from '../../services/image-preload.service';
import { FeedOverviewComponent } from '../../components/common/feed-overview/feed-overview.component';

@Component({
  selector: 'app-home',
  imports: [
    FeedOverviewComponent,
    MatCard,
    MatCardHeader,
    MatCardImage,
    MatCardTitle,
    MatCardContent,
    ErrorDisplayComponent,
    LoadingStateComponent,
    TranslocoDirective,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit {
  private readonly articleService = inject(ArticleService);
  private readonly pollService = inject(PollService);
  private readonly imagePreload = inject(ImagePreloadService);

  articles: ArticleListDto[] = [];
  polls: PollListDto[] = [];
  isLoading = true;
  hasLoaded = false;
  errorOccurred = false;

  readonly welcomeImages = ['img/home/1.jpg', 'img/home/2.jpg', 'img/home/3.jpg', 'img/home/4.jpg'];

  ngOnInit() {
    this.fetchAllData();
  }

  fetchAllData() {
    this.isLoading = true;
    this.errorOccurred = false;

    forkJoin({
      news: this.articleService.getRecent(3, undefined),
      activePolls: this.pollService.getAllActive(undefined),
    }).subscribe({
      next: (result) => {
        this.articles = result.news;
        this.polls = result.activePolls;
        this.imagePreload
          .preload([
            ...this.articles.map((article) => article.primaryImageUrl),
            ...this.welcomeImages,
          ])
          .then(() => {
            this.isLoading = false;
            this.hasLoaded = true;
          });
      },
      error: () => {
        this.isLoading = false;
        this.errorOccurred = true;
      },
    });
  }
}
