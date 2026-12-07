import { Component, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

/**
 * The error messages of one form control, plus the message the API sent for it.
 * Use it inside `mat-form-field` with the `matError` attribute, which puts it in the error slot:
 * `<app-field-errors matError [control]="form.get('name')" [messages]="{ required: '...' }" />`
 */
@Component({
  selector: 'app-field-errors',
  template: `
    @for (message of shownMessages(); track message) {
      <div>{{ message }}</div>
    }
  `,
})
export class FieldErrorsComponent {
  readonly control = input.required<AbstractControl | null>();
  /** Message per validator key, shown in this order. */
  readonly messages = input<Record<string, string>>({});

  // A method, not a computed: control errors are not signals.
  protected shownMessages(): string[] {
    const errors = this.control()?.errors;
    if (!errors) {
      return [];
    }

    const shown = Object.entries(this.messages())
      .filter(([key]) => key in errors)
      .map(([, message]) => message);
    if (errors['serverError']) {
      shown.push(errors['serverError']);
    }
    // Keys that share a message, such as min and max, show it once.
    return [...new Set(shown)];
  }
}
