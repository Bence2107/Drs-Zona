import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { catchError, throwError } from 'rxjs';

export interface HttpValidationError {
  title: string;
  fieldErrors: Record<string, string[]>;
}

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const transloco = inject(TranslocoService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 400 || error.status === 401) {
        return throwError(() => parseValidationErrors(error.error, transloco));
      } else if (error.status === 404) {
        return throwError(() => ({
          title: transloco.translate('common.errors.notFound'),
          fieldErrors: {},
        }));
      } else if (error.status === 500) {
        return throwError(() => ({
          title: transloco.translate('common.errors.server'),
          fieldErrors: {},
        }));
      } else {
        return throwError(() => ({
          title: transloco.translate('common.errors.status', { status: error.status }),
          fieldErrors: {},
        }));
      }
    }),
  );
};

function parseValidationErrors(
  errorResponse: any,
  transloco: TranslocoService,
): HttpValidationError {
  try {
    let errorObj = errorResponse;
    if (typeof errorResponse === 'string') {
      errorObj = JSON.parse(errorResponse);
    }

    const fieldErrors: Record<string, string[]> = {};

    if (errorObj?.field && errorObj?.message) {
      fieldErrors[errorObj.field.toLowerCase()] = [errorObj.message];
    }

    if (errorObj?.errors) {
      for (const field in errorObj.errors) {
        if (Object.prototype.hasOwnProperty.call(errorObj.errors, field)) {
          const cleanKey = field.toLowerCase().replace(/^summary\./, '');
          fieldErrors[cleanKey] = errorObj.errors[field];
        }
      }
    }

    return {
      title:
        errorObj?.title || errorObj?.message || transloco.translate('common.errors.validation'),
      fieldErrors,
    };
  } catch (e) {
    return { title: transloco.translate('common.errors.generic'), fieldErrors: {} };
  }
}
