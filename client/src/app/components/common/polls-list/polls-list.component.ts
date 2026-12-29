import {
  Component,
  ViewChild,
  ElementRef,
  Input,
  EventEmitter,
  Output,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { PollService } from '../../../services/api/poll.service';
import { PollListDto } from '../../../api/models/poll-list-dto';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PollItemComponent } from './poll-item/poll-item.component';
import { PollVoteDialogComponent } from '../../dialogs/poll/poll-vote-dialog/poll-vote-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { TranslocoDirective } from '@jsverse/transloco';
import { AuthService } from '../../../services/api/auth.service';
import { UserProfileResponse } from '../../../api/models/user-profile-response';
import { PollAddDialogComponent } from '../../dialogs/poll/poll-add-dialog/poll-add-dialog.component';
import { EmptyStateComponent } from '../../ui/empty-state/empty-state.component';

@Component({
  selector: 'app-poll-list',
  standalone: true,
  imports: [
    CommonModule,
    PollItemComponent,
    MatButtonModule,
    MatIconModule,
    EmptyStateComponent,
    TranslocoDirective,
  ],
  templateUrl: './polls-list.component.html',
  styleUrl: './polls-list.component.scss',
})
export class PollListComponent {
  private readonly pollService = inject(PollService);
  private readonly dialog = inject(MatDialog);
  private readonly authService = inject(AuthService);

  @ViewChild('carousel', { static: false }) carousel!: ElementRef;
  @Input() userData: UserProfileResponse | null = null;
  @Input() polls: PollListDto[] = [];
  @Input() currentSeriesShortName?: string;
  @Output() pollChanged = new EventEmitter<void>();

  get userId(): string | null {
    return this.authService.currentProfile()?.userId ?? null;
  }

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  scroll(direction: number) {
    const scrollAmount = 374 * direction;
    this.carousel.nativeElement.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  }

  openPollDetails(pollId: string) {
    this.pollService.getPollById(pollId).subscribe({
      next: (pollData) => {
        const dialogRef = this.dialog.open(PollVoteDialogComponent, {
          width: '700px',
          data: { poll: pollData, userId: this.userId },
        });

        dialogRef.afterClosed().subscribe((updatedPoll) => {
          if (updatedPoll) {
            this.polls = this.polls.filter((p) => p.id !== pollId);
          }
        });
      },
    });
  }

  protected openCreatePollDialog() {
    const dialogRef = this.dialog.open(PollAddDialogComponent, {
      width: '1000px',
      disableClose: true,
      data: { selectedShortName: this.currentSeriesShortName },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.pollChanged.emit();
      }
    });
  }
}
