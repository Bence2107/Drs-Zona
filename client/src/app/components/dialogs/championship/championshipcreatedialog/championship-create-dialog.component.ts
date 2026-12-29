import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { SeriesLookupDto } from '../../../../api/models/series-lookup-dto';
import { ChampionshipCreateDto } from '../../../../api/models/championship-create-dto';
import { FormErrorService } from '../../../../services/form-error.service';
import { HttpValidationError } from '../../../../services/error-interceptor.service';
import { ChampionshipService } from '../../../../services/api/championship.service';
import { DialogActionsComponent } from '../../../ui/dialog-actions/dialog-actions.component';
import { FieldErrorsComponent } from '../../../ui/field-errors/field-errors.component';

@Component({
  selector: 'app-championshipcreatedialog',
  imports: [
    DialogActionsComponent,
    FieldErrorsComponent,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './championship-create-dialog.component.html',
  styleUrl: './championship-create-dialog.component.scss',
})
export class ChampionshipCreateDialogComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef =
    inject<MatDialogRef<ChampionshipCreateDialogComponent>>(MatDialogRef);
  private readonly formErrorService = inject(FormErrorService);
  private readonly championshipService = inject(ChampionshipService);

  readonly data = inject(MAT_DIALOG_DATA) as { seriesList: SeriesLookupDto[] };
  isSubmitting = false;
  form: FormGroup;

  private readonly fieldMap: Record<string, string> = {
    seriesid: 'seriesId',
    season: 'season',
    driversname: 'driversName',
    constructorsname: 'constructorsName',
  };

  constructor() {
    this.form = this.fb.group({
      seriesId: ['', Validators.required],
      season: ['', [Validators.required, Validators.pattern(/^\d{4}$/)]],
      driversName: ['', Validators.required],
      constructorsName: ['', Validators.required],
    });
  }

  ngOnInit() {
    if (this.seriesList.length === 1) {
      this.form.patchValue({ seriesId: this.seriesList[0].id });
    }

    this.form.get('season')?.valueChanges.subscribe((year) => {
      if (year?.length === 4) {
        const seriesName =
          this.seriesList.find((s) => s.id === this.form.get('seriesId')?.value)?.name ?? '';
        this.form.patchValue(
          {
            driversName: `${year} ${seriesName} Drivers Championship`,
            constructorsName: `${year} ${seriesName} Constructors Championship`,
          },
          { emitEvent: false },
        );
      }
    });

    this.form.get('seriesId')?.valueChanges.subscribe(() => {
      const year = this.form.get('season')?.value;
      if (year?.length === 4) {
        const seriesName =
          this.seriesList.find((s) => s.id === this.form.get('seriesId')?.value)?.name ?? '';
        this.form.patchValue(
          {
            driversName: `${year} ${seriesName} Drivers Championship`,
            constructorsName: `${year} ${seriesName} Constructors Championship`,
          },
          { emitEvent: false },
        );
      }
    });

    this.formErrorService.clearServerErrorOnChange(this.form);
  }

  get seriesList() {
    return this.data.seriesList;
  }

  submit() {
    if (this.form.invalid) return;
    this.isSubmitting = true;

    const dto: ChampionshipCreateDto = {
      seriesId: this.form.value.seriesId,
      season: this.form.value.season,
      driversName: this.form.value.driversName,
      constructorsName: this.form.value.constructorsName,
    };

    this.championshipService.createChampionship(dto).subscribe({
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
