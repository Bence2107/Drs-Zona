import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatFormField, MatLabel } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';
import { DriverService } from '../../../../services/api/driver.service';
import { ConstructorsService } from '../../../../services/api/constructors.service';
import { ContractsService } from '../../../../services/api/contracts.service';
import { ConstructorListDto } from '../../../../api/models/constructor-list-dto';
import { ContractListDto } from '../../../../api/models/contract-list-dto';
import { DriverListDto } from '../../../../api/models/driver-list-dto';
import { DialogActionsComponent } from '../../../ui/dialog-actions/dialog-actions.component';

/** Opened without data it creates a contract; with `{ contract }` it edits that one. */
export interface ContractDialogData {
  contract: ContractListDto;
}

const EMPTY_ID = '00000000-0000-0000-0000-000000000000';

@Component({
  selector: 'app-contract-dialog',
  imports: [
    DialogActionsComponent,
    MatDialogTitle,
    MatDialogContent,
    ReactiveFormsModule,
    MatFormField,
    MatLabel,
    MatSelect,
    MatOption,
  ],
  templateUrl: './contract-dialog.component.html',
  styleUrl: './contract-dialog.component.scss',
})
export class ContractDialogComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<ContractDialogComponent>);
  private readonly driverService = inject(DriverService);
  private readonly constructorService = inject(ConstructorsService);
  private readonly contractsService = inject(ContractsService);

  private readonly contract = inject<ContractDialogData | null>(MAT_DIALOG_DATA, {
    optional: true,
  })?.contract;
  readonly isEdit = !!this.contract;

  drivers = signal<DriverListDto[]>([]);
  constructors = signal<ConstructorListDto[]>([]);
  isSubmitting = false;
  form!: FormGroup;

  ngOnInit() {
    this.form = this.fb.group({
      driverId: [this.contract?.driverId ?? null],
      teamId: [this.contract?.teamId ?? null],
    });

    this.driverService.getAllDrivers().subscribe((res) => this.drivers.set(res));
    this.constructorService.getAllConstructors().subscribe((res) => this.constructors.set(res));
  }

  submit() {
    if (this.form.invalid) return;
    this.isSubmitting = true;

    const v = this.form.value;
    // The update endpoint takes plain ids, so an empty pick goes as the empty id, as it always has.
    const request = this.contract
      ? this.contractsService.updateContract(
          this.contract.id!,
          v.driverId ?? EMPTY_ID,
          v.teamId ?? EMPTY_ID,
        )
      : this.contractsService.createContract({ driverId: v.driverId, teamId: v.teamId });

    request.subscribe({
      next: () => {
        this.isSubmitting = false;
        this.dialogRef.close(true);
      },
      error: () => {
        this.isSubmitting = false;
      },
    });
  }

  cancel() {
    this.dialogRef.close(false);
  }
}
