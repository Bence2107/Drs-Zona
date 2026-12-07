import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-series-tag',
  template: '{{ tag() }}',
  styleUrl: './series-tag.component.scss',
  host: { '[class]': 'seriesClass()' },
})
export class SeriesTagComponent {
  readonly tag = input.required<string>();

  // The API sends tags in mixed case ("F1", "Nascar"), the colour classes are lower case.
  protected readonly seriesClass = computed(() => 'tag-' + this.tag().trim().toLowerCase());
}
