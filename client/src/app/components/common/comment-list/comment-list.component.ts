import { Component, inject, Input, OnInit } from '@angular/core';
import { MatCard } from '@angular/material/card';
import { CommentService } from '../../../services/api/comment.service';
import { UIComment } from '../../../models/ui-comment';
import { ReactiveFormsModule } from '@angular/forms';
import { CommentItemComponent } from './comment-item/comment-item.component';
import { MatIcon } from '@angular/material/icon';
import { AuthService } from '../../../services/api/auth.service';
import { CommentCreateDto } from '../../../api/models/comment-create-dto';
import { HttpValidationError } from '../../../services/error-interceptor.service';
import { RouterLink } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { ImagePreloadService } from '../../../services/image-preload.service';
import { LoadingStateComponent } from '../../ui/loading-state/loading-state.component';
import { profileAvatar } from '../../../shared/avatar';
import { CommentComposerComponent } from '../comment-composer/comment-composer.component';

@Component({
  selector: 'app-comment-list',
  imports: [
    MatCard,
    ReactiveFormsModule,
    CommentItemComponent,
    MatIcon,
    CommentComposerComponent,
    RouterLink,
    LoadingStateComponent,
    TranslocoDirective,
  ],
  templateUrl: './comment-list.component.html',
  styleUrl: './comment-list.component.scss',
})
export class CommentListComponent implements OnInit {
  private readonly commentService = inject(CommentService);
  private readonly authService = inject(AuthService);
  private readonly imagePreload = inject(ImagePreloadService);

  private readonly transloco = inject(TranslocoService);

  @Input() articleId!: string;
  @Input() articleUrl!: string;
  newCommentText = '';
  commentError = '';
  isSubmitting = false;
  isLoading = true;
  hasLoaded = false;

  submitComment() {
    const userId = this.authService.currentProfile()?.userId;
    if (!this.newCommentText.trim() || !userId) return;

    const dto: CommentCreateDto = {
      articleId: this.articleId,
      content: this.newCommentText.trim(),
      replyToCommentId: undefined,
    };

    this.isSubmitting = true;
    this.commentService.createComment(dto).subscribe({
      next: () => {
        this.newCommentText = '';
        this.commentError = '';
        this.isSubmitting = false;
        this.loadMainComments();
      },
      error: (err: HttpValidationError) => {
        this.commentError =
          err?.fieldErrors?.['content']?.[0] ??
          err?.title ??
          this.transloco.translate('comments.errors.send');
        this.isSubmitting = false;
      },
    });
  }

  isLoogedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  comments: UIComment[] = [];

  get avatarUrl(): string {
    return profileAvatar(this.authService.currentProfile());
  }

  ngOnInit() {
    this.loadMainComments();
  }

  loadMainComments() {
    this.isLoading = true;
    this.commentService.getCommentsWithoutReplies(this.articleId).subscribe({
      next: (comments) => {
        this.imagePreload.preload(comments.map((comment) => comment.userAvatarUrl)).then(() => {
          this.comments = comments as UIComment[];
          this.isLoading = false;
          this.hasLoaded = true;
        });
      },
      error: () => {
        this.isLoading = false;
        this.hasLoaded = true;
      },
    });
  }
}
