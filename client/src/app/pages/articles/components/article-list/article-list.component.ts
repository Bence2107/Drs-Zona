import { Component, DestroyRef, inject, input, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { MatFabButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatFormField, MatLabel } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';
import { TranslocoDirective } from '@jsverse/transloco';
import { ErrorDisplayComponent } from '../../../../components/ui/error-display/error-display.component';
import { LoadingStateComponent } from '../../../../components/ui/loading-state/loading-state.component';
import { EmptyStateComponent } from '../../../../components/ui/empty-state/empty-state.component';
import { ArticleCardComponent } from '../../../../components/ui/article-card/article-card.component';
import { ArticleListDto } from '../../../../api/models/article-list-dto';
import { ArticleListDtoPagedResult } from '../../../../api/models/article-list-dto-paged-result';
import { SeriesListDto } from '../../../../api/models/series-list-dto';
import { ArticleService } from '../../../../services/api/article.service';
import { AuthService } from '../../../../services/api/auth.service';
import { SeriesService } from '../../../../services/api/series.service';
import { ImagePreloadService } from '../../../../services/image-preload.service';

export type ArticleListKind = 'news' | 'review';

interface ArticleListConfig {
  load: (
    articles: ArticleService,
    page: number,
    pageSize: number,
    tag: string | undefined,
  ) => Observable<ArticleListDtoPagedResult>;
  createLink: string;
  // Only the news list keeps its page in the URL; reviews have always paged locally.
  pageInUrl: boolean;
}

const CONFIG: Record<ArticleListKind, ArticleListConfig> = {
  news: {
    load: (articles, page, pageSize, tag) => articles.getAllArticles(page, pageSize, tag),
    createLink: '/admin/articles/create',
    pageInUrl: true,
  },
  review: {
    load: (articles, page, pageSize, tag) => articles.getAllSummary(page, pageSize, tag),
    createLink: '/reviews/add',
    pageInUrl: false,
  },
};

@Component({
  selector: 'app-article-list',
  imports: [
    ArticleCardComponent,
    EmptyStateComponent,
    ErrorDisplayComponent,
    LoadingStateComponent,
    FormsModule,
    RouterLink,
    MatFabButton,
    MatIcon,
    MatTooltip,
    MatPaginator,
    MatFormField,
    MatLabel,
    MatSelect,
    MatOption,
    TranslocoDirective,
  ],
  templateUrl: './article-list.component.html',
  styleUrl: './article-list.component.scss',
})
export class ArticleListComponent implements OnInit {
  private readonly articleService = inject(ArticleService);
  private readonly authService = inject(AuthService);
  private readonly seriesService = inject(SeriesService);
  private readonly imagePreload = inject(ImagePreloadService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly kind = input.required<ArticleListKind>();

  protected readonly articles = signal<ArticleListDto[]>([]);
  protected readonly isLoading = signal(false);
  protected readonly hasLoaded = signal(false);
  protected readonly errorOccurred = signal(false);
  protected readonly seriesList = signal<SeriesListDto[]>([]);
  protected readonly selectedTag = signal<string | undefined>(undefined);
  protected readonly totalElements = signal(0);
  protected readonly pageSize = signal(2);
  protected readonly pageIndex = signal(0);

  protected get config(): ArticleListConfig {
    return CONFIG[this.kind()];
  }

  ngOnInit() {
    if (this.config.pageInUrl) {
      this.route.queryParams.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
        this.pageIndex.set(params['page'] ? +params['page'] : 0);
        this.pageSize.set(params['size'] ? +params['size'] : 2);
        this.fetchArticles();
      });
    } else {
      this.fetchArticles();
    }

    this.seriesService.getSeriesList().subscribe((seriesList) => this.seriesList.set(seriesList));
  }

  onTagChange(tag: string | undefined): void {
    this.selectedTag.set(tag);
    this.pageIndex.set(0);
    this.fetchArticles();
  }

  fetchArticles() {
    this.isLoading.set(true);
    this.errorOccurred.set(false);

    this.config
      .load(this.articleService, this.pageIndex(), this.pageSize(), this.selectedTag())
      .subscribe({
        next: (data) => {
          // Keep the current page on screen until the new one is ready to render
          const items = data.items ?? [];
          this.imagePreload.preload(items.map((article) => article.primaryImageUrl)).then(() => {
            this.articles.set(items);
            this.totalElements.set(data.totalCount!);
            this.isLoading.set(false);
            this.hasLoaded.set(true);
          });
        },
        error: () => {
          this.isLoading.set(false);
          this.errorOccurred.set(true);
        },
      });
  }

  onPageChange(event: PageEvent) {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);

    if (this.config.pageInUrl) {
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { page: event.pageIndex, size: event.pageSize },
        queryParamsHandling: 'merge',
      });
    } else {
      this.fetchArticles();
    }
  }

  protected isAuthorOrAdmin(): boolean {
    const role = this.authService.currentProfile()?.role;
    return role === 'Author' || role === 'Admin';
  }
}
