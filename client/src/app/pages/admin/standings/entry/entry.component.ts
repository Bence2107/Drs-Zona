import { Component, OnInit, signal } from '@angular/core';
import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';
import { FormsModule } from '@angular/forms';
import { MatFormField, MatLabel } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';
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
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { SeriesLookupDto } from '../../../../api/models/series-lookup-dto';
import { CountryFlagPipe } from '../../../../pipes/country-flag.pipe';
import { StandingsService } from '../../../../services/api/standings.service';
import { YearLookupDto } from '../../../../api/models/year-lookup-dto';
import { GrandPrixLookupDto } from '../../../../api/models/grand-prix-lookup-dto';
import { MatTooltip } from '@angular/material/tooltip';
import { GrandPixManageDialogComponent } from '../../../../components/dialogs/grand-prix/grand-prix-creation-dialog/grand-prix-manage-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { ChampionshipService } from '../../../../services/api/championship.service';
import { PageHeaderComponent } from '../../../../components/ui/page-header/page-header.component';
import { EmptyStateComponent } from '../../../../components/ui/empty-state/empty-state.component';

@Component({
  selector: 'app-entry',
  imports: [
    EmptyStateComponent,
    PageHeaderComponent,
    MatButtonToggleGroup,
    FormsModule,
    MatButtonToggle,
    MatFormField,
    MatLabel,
    MatSelect,
    MatOption,
    LoadingStateComponent,
    MatIcon,
    MatCard,
    MatCardHeader,
    MatCardTitle,
    MatCardSubtitle,
    MatCardContent,
    MatCardActions,
    MatButton,
    RouterLink,
    DatePipe,
    CountryFlagPipe,
    MatFabButton,
    MatTooltip,
  ],
  templateUrl: './entry.component.html',
  styleUrl: './entry.component.scss',
})
export class EntryComponent implements OnInit {
  seriesList = signal<SeriesLookupDto[]>([]);
  selectedSeriesId = signal<string | null>(null);
  yearLookups = signal<YearLookupDto[]>([]);
  years = signal<number[]>([]);
  selectedYear = signal<number | null>(null);
  selectedChampionship = signal<string | null>(null);
  grandsPrix = signal<GrandPrixLookupDto[]>([]);
  // Starts true: the list is loaded after the series lookup, the empty state must not flash before it
  isLoading = signal(true);

  constructor(
    private dialog: MatDialog,
    private route: ActivatedRoute,
    private championshipService: ChampionshipService,
    private standingsService: StandingsService,
  ) {}

  ngOnInit() {
    const champIdFromQuery = this.route.snapshot.queryParamMap.get('champId');
    const seasonFromQuery = this.route.snapshot.queryParamMap.get('season');

    this.standingsService.getAllSeries().subscribe({
      next: (res) => {
        const filtered = res.filter((s) => {
          const name = s.name?.toLowerCase() ?? '';
          return !name.includes('wec') && !name.includes('nascar');
        });
        this.seriesList.set(filtered);
        if (filtered.length === 0) {
          this.isLoading.set(false);
          return;
        }

        if (champIdFromQuery) {
          this.preselectByChampId(champIdFromQuery, filtered);
        } else if (seasonFromQuery) {
          this.loadYearsAndPreselectSeason(filtered[0].id!, parseInt(seasonFromQuery));
        } else {
          this.onSeriesChange(filtered[0].id!);
        }
      },
      error: () => this.isLoading.set(false),
    });
  }

  private preselectByChampId(champId: string, series: SeriesLookupDto[]) {
    const tryNext = (index: number) => {
      if (index >= series.length) {
        this.onSeriesChange(series[0].id!);
        return;
      }
      this.championshipService.getSeasonsBySeries(series[index].id!).subscribe((lookups) => {
        const match = lookups.find(
          (l) => l.driversChampId === champId || l.constructorsChampId === champId,
        );
        if (match) {
          this.selectedSeriesId.set(series[index].id!);
          this.yearLookups.set(lookups);
          const years = lookups
            .map((y) => parseInt(y.season!))
            .filter((y) => !isNaN(y))
            .sort((a, b) => b - a);
          this.years.set(years);
          this.selectedYear.set(parseInt(match.season!));
          this.selectedChampionship.set(match.driversChampId ?? null);
          this.loadGrandsPrix(match.driversChampId!);
        } else {
          tryNext(index + 1);
        }
      });
    };
    tryNext(0);
  }

  private loadYearsAndPreselectSeason(seriesId: string, targetYear: number) {
    this.selectedSeriesId.set(seriesId);
    this.championshipService.getSeasonsBySeries(seriesId).subscribe((res) => {
      this.yearLookups.set(res);
      const years = res
        .map((y) => parseInt(y.season!))
        .filter((y) => !isNaN(y))
        .sort((a, b) => b - a);
      this.years.set(years);
      const yearToSelect = years.includes(targetYear) ? targetYear : years[0];
      if (yearToSelect) this.onYearChange(yearToSelect);
      else this.isLoading.set(false);
    });
  }

  loadYears(seriesId: string) {
    this.championshipService.getSeasonsBySeries(seriesId).subscribe((res) => {
      this.yearLookups.set(res);

      const years = res
        .map((y) => parseInt(y.season!))
        .filter((y) => !isNaN(y))
        .sort((a, b) => b - a);

      this.years.set(years);

      if (years.length > 0) {
        this.onYearChange(years[0]);
      } else {
        this.isLoading.set(false);
      }
    });
  }

  loadGrandsPrix(champId: string) {
    this.isLoading.set(true);
    this.championshipService.getGrandPrixByChampionship(champId).subscribe({
      next: (res) => {
        this.grandsPrix.set(res);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  onSeriesChange(seriesId: string) {
    this.selectedSeriesId.set(seriesId);
    this.loadYears(seriesId);
  }

  onYearChange(year: number) {
    this.selectedYear.set(year);

    const match = this.yearLookups().find((y) => parseInt(y.season!) === year);
    if (match) {
      this.selectedChampionship.set(match.driversChampId ?? null);
      this.loadGrandsPrix(match.driversChampId!);
    } else {
      this.isLoading.set(false);
    }
  }

  openCreateDialog() {
    const ref = this.dialog.open(GrandPixManageDialogComponent, {
      width: '560px',
      data: {
        seriesList: this.seriesList(),
        preselectedSeriesId: this.selectedSeriesId(),
        preselectedYear: this.selectedYear(),
      },
    });
    ref.afterClosed().subscribe((result) => {
      if (result) this.loadGrandsPrix(this.selectedChampionship()!);
    });
  }
}
