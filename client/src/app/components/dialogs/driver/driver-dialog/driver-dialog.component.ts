import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatError, MatFormField, MatInput, MatLabel } from '@angular/material/input';
import {
  MatDatepicker,
  MatDatepickerInput,
  MatDatepickerToggle,
} from '@angular/material/datepicker';
import { DriverService } from '../../../../services/api/driver.service';
import { DriverDetailDto } from '../../../../api/models/driver-detail-dto';
import { DriverCreateDto } from '../../../../api/models/driver-create-dto';
import { FormErrorService } from '../../../../services/form-error.service';
import { HttpValidationError } from '../../../../services/error-interceptor.service';
import { DialogActionsComponent } from '../../../ui/dialog-actions/dialog-actions.component';
import { FieldErrorsComponent } from '../../../ui/field-errors/field-errors.component';

/** Opened without data it creates a driver; with `{ driver }` it edits that driver. */
export interface DriverDialogData {
  driver: DriverDetailDto;
}

@Component({
  selector: 'app-driver-dialog',
  imports: [
    DialogActionsComponent,
    FieldErrorsComponent,
    MatDialogTitle,
    MatDialogContent,
    ReactiveFormsModule,
    MatFormField,
    MatLabel,
    MatInput,
    MatError,
    MatDatepickerInput,
    MatDatepickerToggle,
    MatDatepicker,
  ],
  templateUrl: './driver-dialog.component.html',
})
export class DriverDialogComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<DriverDialogComponent>);
  private readonly driverService = inject(DriverService);
  private readonly formErrorService = inject(FormErrorService);

  private readonly driver = inject<DriverDialogData | null>(MAT_DIALOG_DATA, { optional: true })
    ?.driver;
  readonly isEdit = !!this.driver;

  isSubmitting = false;
  form!: FormGroup;

  private readonly fieldMap: Record<string, string> = {
    name: 'name',
    nationality: 'nationality',
    birthdate: 'birthDate',
    totalraces: 'totalRaces',
    totalwins: 'totalWins',
    totalpodiums: 'totalPodiums',
    championships: 'championships',
    polepositions: 'polePositions',
    seasons: 'seasons',
  };

  ngOnInit() {
    const d = this.driver;
    // Editing has never capped the career statistics; aligning it with creating is a separate fix.
    const stat = (max: number): ValidatorFn[] =>
      d
        ? [Validators.required, Validators.min(0)]
        : [Validators.required, Validators.min(0), Validators.max(max)];

    this.form = this.fb.group({
      name: [
        d?.name ?? '',
        [Validators.required, Validators.minLength(2), Validators.maxLength(100)],
      ],
      nationality: [d?.nationality ?? '', [Validators.required, Validators.maxLength(50)]],
      birthDate: [d?.birthDate ? new Date(d.birthDate) : null, Validators.required],
      totalRaces: [d?.totalRaces ?? 0, stat(500)],
      totalWins: [d?.totalWins ?? 0, stat(500)],
      totalPodiums: [d?.totalPodiums ?? 0, stat(1000)],
      championships: [d?.championships ?? 0, stat(99)],
      polePositions: [d?.polePositions ?? 0, stat(200)],
      seasons: [
        d?.seasons ?? 1,
        d
          ? [Validators.required, Validators.min(0)]
          : [Validators.required, Validators.min(1), Validators.max(30)],
      ],
    });

    this.formErrorService.clearServerErrorOnChange(this.form);
  }

  submit() {
    if (this.form.invalid) return;
    this.isSubmitting = true;

    const v = this.form.value;
    const dto: DriverCreateDto = {
      name: v.name,
      nationality: v.nationality,
      birthDate: v.birthDate instanceof Date ? v.birthDate.toISOString() : v.birthDate,
      totalRaces: v.totalRaces,
      totalWins: v.totalWins,
      totalPodiums: v.totalPodiums,
      championships: v.championships,
      polePositions: v.polePositions,
      seasons: v.seasons,
    };

    const request = this.driver
      ? this.driverService.updateDriver({ ...dto, id: this.driver.id })
      : this.driverService.createDriver(dto);

    request.subscribe({
      next: () => {
        this.isSubmitting = false;
        this.dialogRef.close(true);
      },
      error: (err: HttpValidationError) => {
        this.isSubmitting = false;
        this.formErrorService.applyServerErrors(this.form, err, this.fieldMap);
      },
    });
  }

  cancel() {
    this.dialogRef.close(false);
  }
}
