import { ChampionshipRowDto, SeriesLookupDto } from '../../../../api/models';
import { ChampionshipCreateDialogComponent } from '../../../../components/dialogs/championship/championshipcreatedialog/championship-create-dialog.component';
import { Component, OnInit, signal, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { StandingsService } from '../../../../services/api/standings.service';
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
import { MatButton } from '@angular/material/button';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatDivider } from '@angular/material/list';
import { RouterLink } from '@angular/router';
import { ChampionshipService } from '../../../../services/api/championship.service';
import { filterSupportedSeries } from '../../../../shared/supported-series';
import { AdminPageComponent } from '../../../../components/common/admin-page/admin-page.component';
import { AdminFabComponent } from '../../../../components/common/admin-fab/admin-fab.component';
import { SeriesFilterComponent } from '../../../../components/common/series-filter/series-filter.component';

@Component({
  selector: 'app-championships',
  imports: [
    AdminPageComponent,
    AdminFabComponent,
    SeriesFilterComponent,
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
  ],
  templateUrl: './championships.component.html',
  styleUrl: './championships.component.scss',
})
export class ChampionshipsComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly championshipService = inject(ChampionshipService);
  private readonly standingsService = inject(StandingsService);

  seriesList = signal<SeriesLookupDto[]>([]);
  selectedSeriesId = signal<string | null>(null);
  championships = signal<ChampionshipRowDto[]>([]);
  // Starts true: the list is loaded after the series lookup, the empty state must not flash before it
  isLoading = signal(true);

  ngOnInit() {
    this.standingsService.getAllSeries().subscribe({
      next: (res) => {
        const filtered = filterSupportedSeries(res);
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
