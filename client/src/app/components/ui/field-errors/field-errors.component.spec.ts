import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

import { FieldErrorsComponent } from './field-errors.component';

@Component({
  imports: [ReactiveFormsModule, MatFormField, MatLabel, MatInput, MatError, FieldErrorsComponent],
  template: `
    <mat-form-field>
      <mat-label>Név</mat-label>
      <input matInput [formControl]="name" />
      <app-field-errors
        matError
        [control]="name"
        [messages]="{ required: 'Kötelező', minlength: 'Hossz', maxlength: 'Hossz' }"
      />
    </mat-form-field>
  `,
})
class HostComponent {
  readonly name = new FormControl('', [Validators.required, Validators.minLength(3)]);
}

describe('FieldErrorsComponent', () => {
  async function render(setup: (name: FormControl) => void) {
    const fixture = TestBed.createComponent(HostComponent);
    // Binding the control validates it, so errors are set after the first render, as in the app.
    fixture.detectChanges();
    setup(fixture.componentInstance.name);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    return {
      errorSlot: el.querySelector('.mat-mdc-form-field-error-wrapper'),
      messages: Array.from(el.querySelectorAll('app-field-errors div')).map((d) => d.textContent),
    };
  }

  it('shows the validator message in the form field error slot once touched', async () => {
    const { errorSlot, messages } = await render((name) => name.markAsTouched());

    expect(errorSlot?.querySelector('app-field-errors')).not.toBeNull();
    expect(messages).toEqual(['Kötelező']);
  });

  it('adds the server message after the validator messages', async () => {
    const { messages } = await render((name) => {
      name.setValue('ab');
      name.setErrors({ ...name.errors, serverError: 'Foglalt név' });
      name.markAsTouched();
    });

    expect(messages).toEqual(['Hossz', 'Foglalt név']);
  });

  it('shows nothing while the control is valid', async () => {
    const { messages } = await render((name) => {
      name.setValue('Max');
      name.markAsTouched();
    });

    expect(messages).toEqual([]);
  });
});
