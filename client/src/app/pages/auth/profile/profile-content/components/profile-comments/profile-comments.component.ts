import { Component, Input, OnInit, inject } from '@angular/core';
import { UIComment } from '../../../../../../models/ui-comment';
import { CommentService } from '../../../../../../services/api/comment.service';
import { UserProfileResponse } from '../../../../../../api/models/user-profile-response';
import { MatCard } from '@angular/material/card';
import { CommentItemComponent } from '../../../../../../components/common/comment-list/comment-item/comment-item.component';
import { MatIcon } from '@angular/material/icon';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'app-profile-comments',
  imports: [MatCard, CommentItemComponent, MatIcon, TranslocoDirective],
  templateUrl: './profile-comments.component.html',
  styleUrl: './profile-comments.component.scss',
})
export class ProfileCommentsComponent implements OnInit {
  private readonly commentService = inject(CommentService);

  @Input() userData: UserProfileResponse | null = null;

  comments: UIComment[] = [];
  isLoading = true;

  ngOnInit(): void {
    this.loadUserComments();
  }

  loadUserComments() {
    if (!this.userData?.userId) return;

    this.isLoading = true;
    this.commentService.getUsersComments().subscribe({
      next: (data) => {
        this.comments = data.map(
          (comment) =>
            ({
              ...comment,
              upVotes: comment.upVotes ?? 0,
              downVotes: comment.downVotes ?? 0,
              currentUserVote: comment.currentUserVote ?? null,
              replies: [],
              loaded: false,
              loadingReplies: false,
            }) as UIComment,
        );

        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }
}
