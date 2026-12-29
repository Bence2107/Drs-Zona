import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatOption, MatSelect } from '@angular/material/select';
import { TranslocoDirective } from '@jsverse/transloco';
import { SeriesLookupDto } from '../../../api/models/series-lookup-dto';

/** Series picker of the admin results pages: toggle buttons, or a select on narrow screens. */
@Component({
  selector: 'app-series-filter',
  imports: [
    FormsModule,
    MatButtonToggleGroup,
    MatButtonToggle,
    MatFormField,
    MatLabel,
    MatSelect,
    MatOption,
    TranslocoDirective,
  ],
  templateUrl: './series-filter.component.html',
  styleUrl: './series-filter.component.scss',
})
export class SeriesFilterComponent {
  readonly series = input.required<SeriesLookupDto[]>();
  readonly selectedId = input<string | null | undefined>();

  readonly selectedIdChange = output<string>();
}
