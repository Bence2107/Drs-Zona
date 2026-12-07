import { Component, OnInit } from '@angular/core';
import {
  MatCard,
  MatCardContent,
  MatCardHeader,
  MatCardImage,
  MatCardTitle,
} from '@angular/material/card';
import { RecentNewsComponent } from '../../components/common/recent-news-list/recent-news.component';
import { PollListComponent } from '../../components/common/polls-list/polls-list.component';
import { ArticleService } from '../../services/api/article.service';
import { PollService } from '../../services/api/poll.service';
import { forkJoin } from 'rxjs';
import { ArticleListDto } from '../../api/models/article-list-dto';
import { PollListDto } from '../../api/models/poll-list-dto';
import { ErrorDisplayComponent } from '../../components/ui/error-display/error-display.component';
import { LoadingStateComponent } from '../../components/ui/loading-state/loading-state.component';
import { ImagePreloadService } from '../../services/image-preload.service';

@Component({
  selector: 'app-home',
  imports: [
    MatCard,
    MatCardHeader,
    MatCardImage,
    MatCardTitle,
    MatCardContent,
    RecentNewsComponent,
    PollListComponent,
    ErrorDisplayComponent,
    LoadingStateComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit {
  articles: ArticleListDto[] = [];
  polls: PollListDto[] = [];
  isLoading = true;
  hasLoaded = false;
  errorOccurred = false;

  readonly welcomeImages = ['img/home/1.jpg', 'img/home/2.jpg', 'img/home/3.jpg', 'img/home/4.jpg'];

  constructor(
    private articleService: ArticleService,
    private pollService: PollService,
    private imagePreload: ImagePreloadService,
  ) {}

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
