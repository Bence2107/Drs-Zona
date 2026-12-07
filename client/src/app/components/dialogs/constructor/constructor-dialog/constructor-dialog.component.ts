import { Component, inject, OnInit, signal } from '@angular/core';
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
import { MatOption, MatSelect } from '@angular/material/select';
import { ConstructorsService } from '../../../../services/api/constructors.service';
import { BrandsService } from '../../../../services/api/brands.service';
import { BrandListDto } from '../../../../api/models/brand-list-dto';
import { ConstructorCreateDto } from '../../../../api/models/constructor-create-dto';
import { ConstructorDetailDto } from '../../../../api/models/constructor-detail-dto';
import { FormErrorService } from '../../../../services/form-error.service';
import { HttpValidationError } from '../../../../services/error-interceptor.service';
import { DialogActionsComponent } from '../../../ui/dialog-actions/dialog-actions.component';
import { FieldErrorsComponent } from '../../../ui/field-errors/field-errors.component';

/** Opened without data it creates a constructor; with `{ team }` it edits that one. */
export interface ConstructorDialogData {
  // Not `constructor`: every plain object already has that property.
  team: ConstructorDetailDto;
}

@Component({
  selector: 'app-constructor-dialog',
  imports: [
    DialogActionsComponent,
    FieldErrorsComponent,
    MatDialogTitle,
    MatDialogContent,
    ReactiveFormsModule,
    MatFormField,
    MatLabel,
    MatSelect,
    MatOption,
    MatInput,
    MatError,
  ],
  templateUrl: './constructor-dialog.component.html',
})
export class ConstructorDialogComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<ConstructorDialogComponent>);
  private readonly constructorService = inject(ConstructorsService);
  private readonly brandsService = inject(BrandsService);
  private readonly formErrorService = inject(FormErrorService);

  private readonly team = inject<ConstructorDialogData | null>(MAT_DIALOG_DATA, {
    optional: true,
  })?.team;
  readonly isEdit = !!this.team;

  brands = signal<BrandListDto[]>([]);
  isSubmitting = false;
  form!: FormGroup;

  private readonly fieldMap: Record<string, string> = {
    brandid: 'brandId',
    name: 'name',
    nickname: 'nickname',
    foundedyear: 'foundedYear',
    headquarters: 'headQuarters',
    teamchief: 'teamChief',
    technicalchief: 'technicalChief',
    championships: 'championships',
    wins: 'wins',
    podiums: 'podiums',
    seasons: 'seasons',
  };

  ngOnInit() {
    const c = this.team;
    // Editing has never checked these lengths and totals; aligning it with creating is a separate fix.
    const text: ValidatorFn[] = c
      ? [Validators.required]
      : [Validators.required, Validators.maxLength(100)];
    const stat = (max: number): ValidatorFn[] =>
      c
        ? [Validators.required, Validators.min(0)]
        : [Validators.required, Validators.min(0), Validators.max(max)];

    this.form = this.fb.group({
      brandId: [c?.brandId ?? '', Validators.required],
      name: [c?.name ?? '', [Validators.required, Validators.maxLength(100)]],
      nickname: [c?.nickname ?? '', [Validators.required, Validators.maxLength(100)]],
      foundedYear: [
        c?.foundedYear ?? null,
        [Validators.required, Validators.min(1900), Validators.max(2100)],
      ],
      headQuarters: [c?.headQuarters ?? '', text],
      teamChief: [c?.teamChief ?? '', text],
      technicalChief: [c?.technicalChief ?? '', text],
      championships: [c?.championships ?? 0, stat(300)],
      wins: [c?.totalWins ?? 0, stat(500)],
      podiums: [c?.totalPodiums ?? 0, stat(1000)],
      seasons: [c?.seasons ?? 1, [Validators.required, Validators.min(1), Validators.max(99)]],
    });

    this.brandsService.getAllBrands().subscribe((res) => this.brands.set(res));

    this.formErrorService.clearServerErrorOnChange(this.form);
  }

  submit() {
    if (this.form.invalid) return;
    this.isSubmitting = true;

    const v = this.form.value;
    const dto: ConstructorCreateDto = {
      brandId: v.brandId,
      name: v.name,
      nickname: v.nickname,
      foundedYear: v.foundedYear,
      headQuarters: v.headQuarters,
      teamChief: v.teamChief,
      technicalChief: v.technicalChief,
      championships: v.championships,
      wins: v.wins,
      podiums: v.podiums,
      seasons: v.seasons,
    };

    const request = this.team
      ? this.constructorService.updateConstructor({ ...dto, id: this.team.id })
      : this.constructorService.createConstructor(dto);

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
