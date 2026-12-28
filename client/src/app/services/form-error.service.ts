import { inject, Injectable } from '@angular/core';
import { AbstractControl, FormGroup } from '@angular/forms';
import { TranslocoService } from '@jsverse/transloco';
import { HttpValidationError } from './error-interceptor.service';

@Injectable({
  providedIn: 'root',
})
export class FormErrorService {
  private readonly transloco = inject(TranslocoService);

  applyServerErrors(
    form: FormGroup,
    error: HttpValidationError,
    fieldMap: Record<string, string>,
  ): void {
    if (!error?.fieldErrors) {
      form.get('email')?.setErrors({
        serverError: error?.title ?? this.transloco.translate('common.errors.unknown'),
      });
      return;
    }

    let hasFieldError = false;
    for (const backendField of Object.keys(error.fieldErrors)) {
      const controlName = fieldMap[backendField] ?? backendField;
      const control = form.get(controlName);
      if (control) {
        control.setErrors({ serverError: error.fieldErrors[backendField][0] });
        hasFieldError = true;
      }
    }

    if (!hasFieldError && error.title) {
      form.get('email')?.setErrors({ serverError: error.title });
    }
  }

  /** Pass a form group to cover each of its direct controls. */
  clearServerErrorOnChange(controls: AbstractControl[] | FormGroup): void {
    const list = controls instanceof FormGroup ? Object.values(controls.controls) : controls;
    list.forEach((control) => {
      control.valueChanges.subscribe(() => {
        if (control.hasError('serverError')) {
          const errors = { ...control.errors };
          delete errors['serverError'];
          control.setErrors(Object.keys(errors).length ? errors : null);
        }
      });
    });
  }
}
