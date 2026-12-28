import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { of } from 'rxjs';

import { ContractDialogComponent, ContractDialogData } from './contract-dialog.component';
import { ContractsService } from '../../../../services/api/contracts.service';
import { DriverService } from '../../../../services/api/driver.service';
import { ConstructorsService } from '../../../../services/api/constructors.service';
import { translocoTesting } from '../../../../i18n/transloco-testing';

describe('ContractDialogComponent', () => {
  let contractsService: {
    createContract: ReturnType<typeof vi.fn>;
    updateContract: ReturnType<typeof vi.fn>;
  };

  async function render(data: ContractDialogData | null) {
    contractsService = {
      createContract: vi.fn(() => of(undefined)),
      updateContract: vi.fn(() => of(undefined)),
    };
    TestBed.configureTestingModule({
      imports: [translocoTesting()],
      providers: [
        { provide: ContractsService, useValue: contractsService },
        { provide: DriverService, useValue: { getAllDrivers: () => of([]) } },
        { provide: ConstructorsService, useValue: { getAllConstructors: () => of([]) } },
        { provide: MatDialogRef, useValue: { close: vi.fn() } },
        { provide: MAT_DIALOG_DATA, useValue: data },
      ],
    });
    const fixture = TestBed.createComponent(ContractDialogComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('creates a contract when opened without data', async () => {
    const fixture = await render(null);
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('h2')?.textContent).toContain('Új szerződés');
    expect(el.querySelector('form')?.classList).not.toContain('edit');
    fixture.componentInstance.form.patchValue({ driverId: 'd1' });
    fixture.componentInstance.submit();

    expect(contractsService.createContract).toHaveBeenCalledWith({ driverId: 'd1', teamId: null });
    expect(contractsService.updateContract).not.toHaveBeenCalled();
  });

  it('edits the given contract and sends an empty pick as the empty id', async () => {
    const fixture = await render({ contract: { id: 'k1', driverId: 'd1', teamId: 't1' } });
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('h2')?.textContent).toContain('szerkesztése');
    expect(el.querySelector('form')?.classList).toContain('edit');
    fixture.componentInstance.form.patchValue({ teamId: null });
    fixture.componentInstance.submit();

    expect(contractsService.updateContract).toHaveBeenCalledWith(
      'k1',
      'd1',
      '00000000-0000-0000-0000-000000000000',
    );
    expect(contractsService.createContract).not.toHaveBeenCalled();
  });
});
