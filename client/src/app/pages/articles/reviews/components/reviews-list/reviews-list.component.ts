import { Component, Input, OnInit } from '@angular/core';
import { DatePipe, NgClass } from '@angular/common';
import { ErrorDisplayComponent } from '../../../../../components/ui/error-display/error-display.component';
import { MatCard, MatCardContent, MatCardImage } from '@angular/material/card';
import { LoadingStateComponent } from '../../../../../components/ui/loading-state/loading-state.component';
import { RouterLink } from '@angular/router';
import { ArticleListDto } from '../../../../../api/models/article-list-dto';
import { ArticleService } from '../../../../../services/api/article.service';
import { MatFabButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { AuthService } from '../../../../../services/api/auth.service';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatFormField, MatLabel } from '@angular/material/input';
import { MatOption } from '@angular/material/core';
import { MatSelect } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { SeriesListDto } from '../../../../../api/models/series-list-dto';
import { SeriesService } from '../../../../../services/api/series.service';
import { ImagePreloadService } from '../../../../../services/image-preload.service';
import { EmptyStateComponent } from '../../../../../components/ui/empty-state/empty-state.component';

@Component({
  selector: 'app-reviews-list',
  imports: [
    EmptyStateComponent,
    DatePipe,
    ErrorDisplayComponent,
    MatCard,
    MatCardContent,
    MatCardImage,
    LoadingStateComponent,
    RouterLink,
    MatFabButton,
    MatIcon,
    MatTooltip,
    MatPaginator,
    NgClass,
    MatFormField,
    MatLabel,
    MatOption,
    MatSelect,
    FormsModule,
  ],
  templateUrl: './reviews-list.component.html',
  styleUrl: './reviews-list.component.scss',
})
export class ReviewsListComponent implements OnInit {
  @Input() reviews: ArticleListDto[] = [];
  isLoading = false;
  hasLoaded = false;
  errorOccurred = false;

  seriesList: SeriesListDto[] = [];
  selectedTag: string | undefined = undefined;
  totalElements = 0;
  pageSize = 2;
  pageIndex = 0;

  constructor(
    private articleService: ArticleService,
    private authService: AuthService,
    private seriesService: SeriesService,
    private imagePreload: ImagePreloadService,
  ) {}

  ngOnInit() {
    this.fetchArticles();

    this.seriesService.getSeriesList().subscribe((seriesList) => {
      this.seriesList = seriesList;
    });
  }

  onTagChange(tag: string | undefined): void {
    this.selectedTag = tag;
    this.pageIndex = 0;
    this.fetchArticles();
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.fetchArticles();
  }

  fetchArticles() {
    this.isLoading = true;
    this.errorOccurred = false;

    this.articleService.getAllSummary(this.pageIndex, this.pageSize, this.selectedTag).subscribe({
      next: (data) => {
        // Keep the current page on screen until the new one is ready to render
        const items = data.items ?? [];
        this.imagePreload.preload(items.map((review) => review.primaryImageUrl)).then(() => {
          this.reviews = items;
          this.totalElements = data.totalCount!;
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

  protected isAuthorOrAdmin(): boolean {
    const role = this.authService.currentProfile()?.role;
    return role === 'Author' || role === 'Admin';
  }
}
