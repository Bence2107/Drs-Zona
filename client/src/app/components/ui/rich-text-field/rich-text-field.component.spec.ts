import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { RichTextFieldComponent } from './rich-text-field.component';
import { translocoTesting } from '../../../i18n/transloco-testing';

@Component({
  imports: [ReactiveFormsModule, RichTextFieldComponent],
  template: `
    <form [formGroup]="form">
      <div formGroupName="summary">
        <app-rich-text-field
          controlName="secondSection"
          label="Második szöveges blokk"
          requiredMessage="A második szekció kitöltése kötelező"
        />
      </div>
    </form>
  `,
})
class HostComponent {
  readonly form = new FormGroup({
    summary: new FormGroup({ secondSection: new FormControl('', Validators.required) }),
  });
}

describe('RichTextFieldComponent', () => {
  async function render() {
    TestBed.configureTestingModule({
      imports: [translocoTesting()],
      // The editor asks HttpClient for its image upload setup.
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const control = fixture.componentInstance.form.controls.summary.controls.secondSection;
    const errors = () =>
      Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.comment-error')).map(
        (e) => e.textContent?.trim(),
      );
    return { fixture, control, errors };
  }

  it('binds to the named control inside a nested form group', async () => {
    const { fixture, control } = await render();

    expect(fixture.nativeElement.querySelector('label').textContent).toContain('Második');
    expect(fixture.nativeElement.querySelector('angular-editor')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.angular-editor-placeholder').textContent).toBe(
      'Írd be a szöveget ide...',
    );
    control.setValue('<p>Szöveg</p>');
    expect(control.valid).toBe(true);
  });

  it('shows the required message once touched, and the server message', async () => {
    const { fixture, control, errors } = await render();
    expect(errors()).toEqual([]);

    control.markAsTouched();
    control.setErrors({ required: true, serverError: 'Túl rövid' });
    fixture.detectChanges();

    expect(errors()).toEqual(['A második szekció kitöltése kötelező', 'Túl rövid']);
  });
});
