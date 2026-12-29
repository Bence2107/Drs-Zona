import { Component, inject, Input, OnInit } from '@angular/core';
import { MatCard, MatCardContent, MatCardFooter } from '@angular/material/card';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { MatButton, MatFabButton } from '@angular/material/button';
import { LoadingStateComponent } from '../../components/ui/loading-state/loading-state.component';
import { ErrorDisplayComponent } from '../../components/ui/error-display/error-display.component';
import { ArticleDetailDto } from '../../api/models/article-detail-dto';
import { ArticleService } from '../../services/api/article.service';
import { MatDivider } from '@angular/material/list';
import { CommentListComponent } from '../../components/common/comment-list/comment-list.component';
import { AuthService } from '../../services/api/auth.service';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatDialog } from '@angular/material/dialog';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { ConfirmDialogComponent } from '../../components/dialogs/confirmdialog/confirm-dialog.component';
import { ImagePreloadService } from '../../services/image-preload.service';
import { avatarOrDefault } from '../../shared/avatar';

@Component({
  selector: 'app-article',
  imports: [
    MatCard,
    RouterLink,
    MatButton,
    MatCardContent,
    MatCardFooter,
    ErrorDisplayComponent,
    MatDivider,
    CommentListComponent,
    LoadingStateComponent,
    MatFabButton,
    MatIcon,
    MatTooltip,
    MatMenuTrigger,
    MatMenu,
    MatMenuItem,
    TranslocoDirective,
  ],
  templateUrl: './article.component.html',
  styleUrl: './article.component.scss',
})
export class ArticleComponent implements OnInit {
  private readonly articleService = inject(ArticleService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly imagePreload = inject(ImagePreloadService);

  private readonly transloco = inject(TranslocoService);

  @Input() article: ArticleDetailDto | any;
  isLoading = false;
  errorOccurred = false;

  ngOnInit() {
    this.fetchArticle();
  }

  get userId(): string | null {
    return this.authService.currentProfile()?.userId ?? null;
  }

  get avatarUrl(): string {
    return avatarOrDefault(this.article.authorImageUrl);
  }

  protected isTheAuthorOrAdmin(): boolean {
    const role = this.authService.currentProfile()?.role;
    if (role === 'Admin') {
      return true;
    }

    return this.article?.authorId == this.userId;
  }

  fetchArticle() {
    const slug = this.route.snapshot.paramMap.get('slug');

    if (slug === null) {
      this.router.navigate(['/news']);
    }

    this.isLoading = true;
    this.errorOccurred = false;

    if (slug != null) {
      this.articleService.getBySlug(slug).subscribe({
        next: (data) => {
          this.article = data;
          this.imagePreload
            .preload([
              data.primaryImageUrl,
              data.secondaryImageUrl,
              data.thirdImageUrl,
              data.lastImageUrl,
              data.authorImageUrl,
            ])
            .then(() => (this.isLoading = false));
        },
        error: () => {
          console.error();
          this.isLoading = false;
          this.errorOccurred = true;
        },
      });
    }
  }

  deleteArticle() {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: this.transloco.translate('article.deleteDialog.title'),
        message: this.transloco.translate('article.deleteDialog.message'),
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.articleService.delete(this.article.id!).subscribe(() => {
          this.router.navigate(['/news']);
        });
      }
    });
  }
}
