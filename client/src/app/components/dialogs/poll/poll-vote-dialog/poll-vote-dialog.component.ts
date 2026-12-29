import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PollDto } from '../../../../api/models/poll-dto';
import { PollService } from '../../../../services/api/poll.service';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { AuthService } from '../../../../services/api/auth.service';
import { NotificationService } from '../../../../services/notification.service';

export interface PollDialogData {
  poll: PollDto;
  userId: string | null;
}

@Component({
  selector: 'app-poll-vote-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatMenuTrigger,
    MatMenu,
    MatMenuItem,
    TranslocoDirective,
  ],
  templateUrl: './poll-vote-dialog.component.html',
  styleUrl: './poll-vote-dialog.component.scss',
})
export class PollVoteDialogComponent {
  readonly dialogRef = inject<MatDialogRef<PollVoteDialogComponent>>(MatDialogRef);
  readonly data = inject<PollDialogData>(MAT_DIALOG_DATA);
  private readonly pollService = inject(PollService);
  private readonly authService = inject(AuthService);

  poll: PollDto;
  userId: string | null;

  private readonly notification = inject(NotificationService);
  private readonly transloco = inject(TranslocoService);

  constructor() {
    const data = this.data;

    this.poll = data.poll;
    this.userId = data.userId;
  }

  get voted(): boolean {
    return !!this.poll.pollOptions?.some((o) => o.isUserChoice);
  }

  private refreshData() {
    this.pollService.getPollById(this.poll.id!).subscribe({
      next: (updatedPoll) => {
        this.poll = updatedPoll;
      },
      error: (err) => console.error(err),
    });
  }

  onVote(optionId: string): void {
    const selectedOption = this.poll.pollOptions?.find((o) => o.id === optionId);
    if (!this.userId || !selectedOption || selectedOption.isUserChoice) return;

    this.pollService.vote(this.poll.id!, optionId).subscribe({
      next: () => this.refreshData(),
      error: () => {
        this.notification.show(this.transloco.translate('polls.alreadyVoted'));
      },
    });
  }

  isMyPoll(authorId: string | null | undefined) {
    return this.authService.currentProfile()?.userId === authorId;
  }

  removePoll() {
    this.pollService.deletePoll(this.poll.id!).subscribe({
      next: () => this.dialogRef.close('deleted'),
    });
  }
}
