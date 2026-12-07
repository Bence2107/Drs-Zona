import { Component, OnInit, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ConstructorsService } from '../../../../services/api/constructors.service';
import { ConstructorListDto } from '../../../../api/models/constructor-list-dto';
import { LoadingStateComponent } from '../../../../components/ui/loading-state/loading-state.component';
import { MatIcon } from '@angular/material/icon';
import { MatCard, MatCardHeader, MatCardTitle } from '@angular/material/card';
import { MatFabButton, MatIconButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { ConstructorCreateDialogComponent } from '../../../../components/dialogs/constructor/constructor-create-dialog/constructor-create-dialog.component';
import { ConstructorEditDialogComponent } from '../../../../components/dialogs/constructor/constructor-edit-dialog/constructor-edit-dialog.component';
import { PageHeaderComponent } from '../../../../components/ui/page-header/page-header.component';
import { EmptyStateComponent } from '../../../../components/ui/empty-state/empty-state.component';

@Component({
  selector: 'app-constructors',
  imports: [
    EmptyStateComponent,
    PageHeaderComponent,
    LoadingStateComponent,
    MatIcon,
    MatCard,
    MatCardHeader,
    MatCardTitle,
    MatIconButton,
    MatTooltip,
    MatFabButton,
  ],
  templateUrl: './constructors.component.html',
  styleUrl: './constructors.component.scss',
})
export class ConstructorsComponent implements OnInit {
  constructors = signal<ConstructorListDto[]>([]);
  isLoading = signal(false);

  constructor(
    private dialog: MatDialog,
    private constructorService: ConstructorsService,
  ) {}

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
    const ref = this.dialog.open(ConstructorCreateDialogComponent, { width: '600px' });
    ref.afterClosed().subscribe((result) => {
      if (result) this.loadConstructors();
    });
  }

  openEditDialog(constructor: ConstructorListDto) {
    this.constructorService.getConstructorById(constructor.id!).subscribe((detail) => {
      const ref = this.dialog.open(ConstructorEditDialogComponent, {
        width: '600px',
        data: { constructor: detail },
      });
      ref.afterClosed().subscribe((result) => {
        if (result) this.loadConstructors();
      });
    });
  }
}
