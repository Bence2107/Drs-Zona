import { Component, input, OnChanges, inject } from '@angular/core';
import { GrandPrixDetailDto } from '../../../../api/models/grand-prix-detail-dto';
import { LoadingStateComponent } from '../../../../components/ui/loading-state/loading-state.component';
import { signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { TranslocoDirective } from '@jsverse/transloco';
import { GrandsPrixService } from '../../../../services/api/grands-prix.service';
import { ImagePreloadService } from '../../../../services/image-preload.service';
import { LocalDatePipe } from '../../../../pipes/local-date.pipe';

@Component({
  selector: 'app-circuit-info',
  imports: [LoadingStateComponent, LocalDatePipe, MatIcon, TranslocoDirective],
  templateUrl: './circuit-info.component.html',
  styleUrl: './circuit-info.component.scss',
})
export class CircuitInfoComponent implements OnChanges {
  private readonly grandPrixService = inject(GrandsPrixService);
  private readonly imagePreload = inject(ImagePreloadService);

  grandPrixId = input.required<string>();

  detail = signal<GrandPrixDetailDto | null>(null);
  isLoading = signal(false);

  ngOnChanges() {
    const gpId = this.grandPrixId();
    if (!gpId) return;
    this.isLoading.set(true);
    this.grandPrixService.getGrandPrixById(gpId).subscribe({
      next: (res) => {
        // Keep the previous circuit on screen until the new one is ready to render
        this.imagePreload
          .preload([res.circuitDetail?.lightImageUrl, res.circuitDetail?.darkImageUrl])
          .then(() => {
            this.detail.set(res);
            this.isLoading.set(false);
          });
      },
      error: () => this.isLoading.set(false),
    });
  }

  get circuitImageUrl(): string | null {
    const c = this.detail()?.circuitDetail;
    if (!c) return null;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      return c.darkImageUrl ?? c.lightImageUrl ?? null;
    }
    return c.lightImageUrl ?? c.darkImageUrl ?? null;
  }

  formatLength(length: number): string {
    return length.toFixed(3) + ' km';
  }
}
