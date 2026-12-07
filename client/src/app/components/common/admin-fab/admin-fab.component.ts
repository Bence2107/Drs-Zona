import { Component, input, output } from '@angular/core';
import { MatFabButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';

/** The floating "add" button of the admin pages. */
@Component({
  selector: 'app-admin-fab',
  imports: [MatFabButton, MatIcon, MatTooltip],
  template: `
    <button mat-fab color="primary" [matTooltip]="tooltip()" (click)="pressed.emit()">
      <mat-icon>{{ icon() }}</mat-icon>
    </button>
  `,
  styles: `
    // Pages may move it by targeting app-admin-fab; their selector outranks :host.
    :host {
      position: fixed;
      bottom: 48px;
      right: 48px;
      z-index: 100;
    }
  `,
})
export class AdminFabComponent {
  readonly tooltip = input.required<string>();
  readonly icon = input('add');

  readonly pressed = output<void>();
}
