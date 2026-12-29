import { Component, OnInit, signal, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ContractListDto } from '../../../../api/models/contract-list-dto';
import { LoadingStateComponent } from '../../../../components/ui/loading-state/loading-state.component';
import { MatIcon } from '@angular/material/icon';
import { MatCard } from '@angular/material/card';
import {
  MatCell,
  MatCellDef,
  MatColumnDef,
  MatHeaderCell,
  MatHeaderCellDef,
  MatHeaderRow,
  MatHeaderRowDef,
  MatRow,
  MatRowDef,
  MatTable,
} from '@angular/material/table';
import { MatIconButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import {
  ContractDialogComponent,
  ContractDialogData,
} from '../../../../components/dialogs/contract/contract-dialog/contract-dialog.component';
import { ConfirmDialogComponent } from '../../../../components/dialogs/confirmdialog/confirm-dialog.component';
import { ContractsService } from '../../../../services/api/contracts.service';
import { AdminPageComponent } from '../../../../components/common/admin-page/admin-page.component';
import { AdminFabComponent } from '../../../../components/common/admin-fab/admin-fab.component';

@Component({
  selector: 'app-contracts',
  imports: [
    AdminPageComponent,
    AdminFabComponent,
    LoadingStateComponent,
    MatIcon,
    MatCard,
    MatTable,
    MatHeaderCell,
    MatCell,
    MatColumnDef,
    MatCellDef,
    MatHeaderCellDef,
    MatIconButton,
    MatTooltip,
    MatHeaderRow,
    MatRow,
    MatRowDef,
    MatHeaderRowDef,
  ],
  templateUrl: './contracts.component.html',
  styleUrl: './contracts.component.scss',
})
export class ContractsComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly contractsService = inject(ContractsService);

  contracts = signal<ContractListDto[]>([]);
  isLoading = signal(false);

  columns = ['driver', 'team', 'actions'];

  ngOnInit() {
    this.loadContracts();
  }

  private loadContracts() {
    this.isLoading.set(true);
    this.contractsService.getAllContracts().subscribe({
      next: (res) => {
        this.contracts.set(res);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  openCreateDialog() {
    const ref = this.dialog.open(ContractDialogComponent, { width: '480px' });
    ref.afterClosed().subscribe((result) => {
      if (result) this.loadContracts();
    });
  }

  openEditDialog(contract: ContractListDto) {
    const ref = this.dialog.open<ContractDialogComponent, ContractDialogData>(
      ContractDialogComponent,
      {
        width: '480px',
        data: { contract },
      },
    );
    ref.afterClosed().subscribe((result) => {
      if (result) this.loadContracts();
    });
  }

  deleteContract(contract: ContractListDto) {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Szerződés törlése',
        message: `Biztosan törlöd a(z) ${contract.driverName} — ${contract.teamName} szerződést?`,
        confirmText: 'Törlés',
      },
    });

    ref.afterClosed().subscribe((confirmed) => {
      if (!confirmed) return;
      this.contractsService.deleteContract(contract.id!).subscribe({
        next: () => this.loadContracts(),
      });
    });
  }
}
