import { Component, OnInit, signal, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ConstructorsService } from '../../../../services/api/constructors.service';
import { ConstructorListDto } from '../../../../api/models/constructor-list-dto';
import { LoadingStateComponent } from '../../../../components/ui/loading-state/loading-state.component';
import { MatIcon } from '@angular/material/icon';
import { MatCard, MatCardHeader, MatCardTitle } from '@angular/material/card';
import { MatIconButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import {
  ConstructorDialogComponent,
  ConstructorDialogData,
} from '../../../../components/dialogs/constructor/constructor-dialog/constructor-dialog.component';
import { AdminPageComponent } from '../../../../components/common/admin-page/admin-page.component';
import { AdminFabComponent } from '../../../../components/common/admin-fab/admin-fab.component';

@Component({
  selector: 'app-constructors',
  imports: [
    AdminPageComponent,
    AdminFabComponent,
    LoadingStateComponent,
    MatIcon,
    MatCard,
    MatCardHeader,
    MatCardTitle,
    MatIconButton,
    MatTooltip,
  ],
  templateUrl: './constructors.component.html',
  styleUrl: './constructors.component.scss',
})
export class ConstructorsComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly constructorService = inject(ConstructorsService);

  constructors = signal<ConstructorListDto[]>([]);
  isLoading = signal(false);

  ngOnInit() {
    this.loadConstructors();
  }

  loadConstructors() {
    this.isLoading.set(true);
    this.constructorService.getAllConstructors().subscribe({
      next: (res) => {
        this.constructors.set(res);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  openCreateDialog() {
    const ref = this.dialog.open(ConstructorDialogComponent, { width: '600px' });
    ref.afterClosed().subscribe((result) => {
      if (result) this.loadConstructors();
    });
  }

  openEditDialog(constructor: ConstructorListDto) {
    this.constructorService.getConstructorById(constructor.id!).subscribe((detail) => {
      const ref = this.dialog.open<ConstructorDialogComponent, ConstructorDialogData>(
        ConstructorDialogComponent,
        {
          width: '600px',
          data: { team: detail },
        },
      );
      ref.afterClosed().subscribe((result) => {
        if (result) this.loadConstructors();
      });
    });
  }
}
