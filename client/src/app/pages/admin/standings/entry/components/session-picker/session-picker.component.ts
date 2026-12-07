import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatOption, MatSelect } from '@angular/material/select';

/** Session chips, replaced by a select on phones. Projected content sits after the chips. */
@Component({
  selector: 'app-session-picker',
  imports: [FormsModule, MatButton, MatFormField, MatLabel, MatSelect, MatOption],
  templateUrl: './session-picker.component.html',
  styleUrl: './session-picker.component.scss',
})
export class SessionPickerComponent {
  readonly sessions = input<readonly string[] | null | undefined>([]);
  readonly selected = input('');
  readonly label = input<string>();

  /** Emitted on every pick, also of the current session, so a page can reload it. */
  readonly selectedChange = output<string>();
}
