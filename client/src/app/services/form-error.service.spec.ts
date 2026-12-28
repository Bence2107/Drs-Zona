import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslocoService } from '@jsverse/transloco';

import { translocoTesting } from '../i18n/transloco-testing';
import { HttpValidationError } from './error-interceptor.service';
import { FormErrorService } from './form-error.service';

describe('FormErrorService', () => {
  let service: FormErrorService;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [translocoTesting()] });
    service = TestBed.inject(FormErrorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('names an error without details in the active language', () => {
    const form = new FormGroup({ email: new FormControl('') });
    const error = {} as HttpValidationError;

    service.applyServerErrors(form, error, {});
    expect(form.controls.email.errors).toEqual({ serverError: 'Ismeretlen hiba' });

    TestBed.inject(TranslocoService).setActiveLang('en');
    service.applyServerErrors(form, error, {});
    expect(form.controls.email.errors).toEqual({ serverError: 'Unknown error' });
  });

  it('clears only the server error of a control in the group once it changes', () => {
    const name = new FormControl('', Validators.required);
    const form = new FormGroup({ name, season: new FormControl('') });
    service.clearServerErrorOnChange(form);

    name.setErrors({ serverError: 'Foglalt név', required: true });
    name.setValue('');
    expect(name.errors).toEqual({ required: true });

    form.controls.season.setErrors({ serverError: 'Hibás szezon' });
    form.controls.season.setValue('2025');
    expect(form.controls.season.errors).toBeNull();
  });
});
