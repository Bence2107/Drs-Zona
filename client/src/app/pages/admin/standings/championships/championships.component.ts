import { ChampionshipRowDto, SeriesLookupDto } from '../../../../api/models';
import { ChampionshipCreateDialogComponent } from '../../../../components/dialogs/championship/championshipcreatedialog/championship-create-dialog.component';
import { Component, OnInit, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { StandingsService } from '../../../../services/api/standings.service';
import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';
import { FormsModule } from '@angular/forms';
import { LoadingStateComponent } from '../../../../components/ui/loading-state/loading-state.component';
import { MatIcon } from '@angular/material/icon';
import {
  MatCard,
  MatCardActions,
  MatCardContent,
  MatCardHeader,
  MatCardSubtitle,
  MatCardTitle,
} from '@angular/material/card';
import { MatButton, MatFabButton } from '@angular/material/button';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatDivider } from '@angular/material/list';
import { RouterLink } from '@angular/router';
import { MatTooltip } from '@angular/material/tooltip';
import { MatFormField, MatLabel } from '@angular/material/input';
import { MatOption } from '@angular/material/core';
import { MatSelect } from '@angular/material/select';
import { ChampionshipService } from '../../../../services/api/championship.service';
import { PageHeaderComponent } from '../../../../components/ui/page-header/page-header.component';
import { EmptyStateComponent } from '../../../../components/ui/empty-state/empty-state.component';

@Component({
  selector: 'app-championships',
  imports: [
    EmptyStateComponent,
    PageHeaderComponent,
    MatButtonToggleGroup,
    FormsModule,
    MatButtonToggle,
    LoadingStateComponent,
    MatIcon,
    MatCard,
    MatCardHeader,
    MatCardSubtitle,
    MatCardTitle,
    MatButton,
    MatMenu,
    MatCardContent,
    MatMenuItem,
    MatMenuTrigger,
    MatDivider,
    RouterLink,
    MatCardActions,
    MatFabButton,
    MatTooltip,
    MatFormField,
    MatLabel,
    MatOption,
    MatSelect,
  ],
  templateUrl: './championships.component.html',
  styleUrl: './championships.component.scss',
})
export class ChampionshipsComponent implements OnInit {
  seriesList = signal<SeriesLookupDto[]>([]);
  selectedSeriesId = signal<string | null>(null);
  championships = signal<ChampionshipRowDto[]>([]);
  // Starts true: the list is loaded after the series lookup, the empty state must not flash before it
  isLoading = signal(true);

  constructor(
    private dialog: MatDialog,
    private championshipService: ChampionshipService,
    private standingsService: StandingsService,
  ) {}

  ngOnInit() {
    this.standingsService.getAllSeries().subscribe({
      next: (res) => {
        const filtered = res.filter((s) => {
          const name = s.name?.toLowerCase() ?? '';
          return !name.includes('wec') && !name.includes('nascar');
        });
        this.seriesList.set(filtered);
        if (filtered.length > 0) {
          this.onSeriesChange(filtered[0].id!);
        } else {
          this.isLoading.set(false);
        }
      },
      error: () => this.isLoading.set(false),
    });
  }

  onSeriesChange(seriesId: string) {
    this.selectedSeriesId.set(seriesId);
    this.loadChampionships();
  }

  loadChampionships() {
    const seriesId = this.selectedSeriesId();
    if (!seriesId) return;
    this.isLoading.set(true);
    this.championshipService.getAllChampionshipsBySeries(seriesId).subscribe({
      next: (res) => {
        this.championships.set(res);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  statusIcon(status: string): string {
    return (
      { Upcoming: 'schedule', Active: 'play_circle', Finished: 'check_circle' }[status] ?? 'help'
    );
  }

  updateStatus(champ: ChampionshipRowDto, status: string) {
    this.championshipService
      .updateChampionship(champ.driversChampId!, champ.constructorsChampId!, status)
      .subscribe({
        next: () => {
          champ.status = status;
        },
      });
  }

  openCreateDialog() {
    const ref = this.dialog.open(ChampionshipCreateDialogComponent, {
      width: '480px',
      data: { seriesList: this.seriesList() },
    });
    ref.afterClosed().subscribe((result) => {
      if (result) this.loadChampionships();
    });
  }
}
