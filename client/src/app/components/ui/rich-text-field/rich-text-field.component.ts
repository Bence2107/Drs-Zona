import { Component, inject, input } from '@angular/core';
import { ControlContainer, ReactiveFormsModule } from '@angular/forms';
import { TranslocoDirective } from '@jsverse/transloco';
import { AngularEditorConfig, AngularEditorModule } from '@kolkov/angular-editor';

export const EDITOR_CONFIG: AngularEditorConfig = {
  editable: true,
  spellcheck: true,
  height: 'auto',
  minHeight: '200px',
  maxHeight: 'auto',
  width: 'auto',
  minWidth: '0',
  translate: 'yes',
  enableToolbar: true,
  showToolbar: true,
  defaultParagraphSeparator: 'p',
  defaultFontName: ' Roboto, Helvetica Neue, sans-serif;',
  defaultFontSize: '',
  fonts: [
    { class: 'arial', name: 'Arial' },
    { class: 'times-new-roman', name: 'Times New Roman' },
    { class: 'calibri', name: 'Calibri' },
  ],
  toolbarHiddenButtons: [['insertImage', 'insertVideo']],
};

/**
 * A labelled rich-text editor bound to a control of the surrounding form by name,
 * with its required and server error messages.
 */
@Component({
  selector: 'app-rich-text-field',
  imports: [ReactiveFormsModule, AngularEditorModule, TranslocoDirective],
  templateUrl: './rich-text-field.component.html',
  styleUrl: './rich-text-field.component.scss',
  // Hands the parent's form group (or formGroupName) to formControlName in this template.
  viewProviders: [
    {
      provide: ControlContainer,
      useFactory: () => inject(ControlContainer, { skipSelf: true }),
    },
  ],
})
export class RichTextFieldComponent {
  private readonly container = inject(ControlContainer, { skipSelf: true });

  readonly controlName = input.required<string>();
  readonly label = input.required<string>();
  /** Shown once the field was left empty; without it only server errors show. */
  readonly requiredMessage = input<string>();

  protected readonly config = EDITOR_CONFIG;

  protected get control() {
    return this.container.control?.get(this.controlName()) ?? null;
  }

  // The editor does not mark its control as touched on blur, so required errors would never show.
  protected onBlur(): void {
    this.control?.markAsTouched();
    this.control?.updateValueAndValidity();
  }
}
