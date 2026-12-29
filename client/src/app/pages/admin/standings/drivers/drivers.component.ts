import { Component, OnInit, signal, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { DriverService } from '../../../../services/api/driver.service';
import { DriverListDto } from '../../../../api/models/driver-list-dto';
import { LoadingStateComponent } from '../../../../components/ui/loading-state/loading-state.component';
import { MatIcon } from '@angular/material/icon';
import {
  MatCard,
  MatCardContent,
  MatCardHeader,
  MatCardSubtitle,
  MatCardTitle,
} from '@angular/material/card';
import { MatIconButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import {
  DriverDialogComponent,
  DriverDialogData,
} from '../../../../components/dialogs/driver/driver-dialog/driver-dialog.component';
import { AdminPageComponent } from '../../../../components/common/admin-page/admin-page.component';
import { AdminFabComponent } from '../../../../components/common/admin-fab/admin-fab.component';

@Component({
  selector: 'app-drivers',
  imports: [
    AdminPageComponent,
    AdminFabComponent,
    LoadingStateComponent,
    MatIcon,
    MatCard,
    MatCardHeader,
    MatCardTitle,
    MatCardSubtitle,
    MatIconButton,
    MatTooltip,
    MatCardContent,
  ],
  templateUrl: './drivers.component.html',
  styleUrl: './drivers.component.scss',
})
export class DriversComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly driverService = inject(DriverService);

  drivers = signal<DriverListDto[]>([]);
  isLoading = signal(false);

  ngOnInit() {
    this.loadDrivers();
  }

  private loadDrivers() {
    this.isLoading.set(true);
    this.driverService.getAllDrivers().subscribe({
      next: (res) => {
        this.drivers.set(res);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  openCreateDialog() {
    const ref = this.dialog.open(DriverDialogComponent, { width: '560px' });
    ref.afterClosed().subscribe((result) => {
      if (result) this.loadDrivers();
    });
  }

  openEditDialog(driver: DriverListDto) {
    this.driverService.getDriverById(driver.id!).subscribe((detail) => {
      const ref = this.dialog.open<DriverDialogComponent, DriverDialogData>(DriverDialogComponent, {
        width: '560px',
        data: { driver: detail },
      });
      ref.afterClosed().subscribe((result) => {
        if (result) this.loadDrivers();
      });
    });
  }
}
