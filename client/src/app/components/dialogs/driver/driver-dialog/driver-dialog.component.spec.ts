import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { provideNativeDateAdapter } from '@angular/material/core';
import { of } from 'rxjs';

import { DriverDialogComponent } from './driver-dialog.component';
import { DriverService } from '../../../../services/api/driver.service';
import { DriverDetailDto } from '../../../../api/models/driver-detail-dto';
import { translocoTesting } from '../../../../i18n/transloco-testing';

describe('DriverDialogComponent', () => {
  const driver: DriverDetailDto = {
    id: 'd1',
    name: 'Max Verstappen',
    nationality: 'Dutch',
    birthDate: '1997-09-30T00:00:00Z',
    totalRaces: 600,
    totalWins: 60,
    totalPodiums: 110,
    championships: 4,
    polePositions: 40,
    seasons: 11,
  };

  let driverService: {
    createDriver: ReturnType<typeof vi.fn>;
    updateDriver: ReturnType<typeof vi.fn>;
  };
  let dialogRef: { close: ReturnType<typeof vi.fn> };

  async function render(data: { driver: DriverDetailDto } | null) {
    driverService = { createDriver: vi.fn(() => of({})), updateDriver: vi.fn(() => of({})) };
    dialogRef = { close: vi.fn() };
    TestBed.configureTestingModule({
      imports: [translocoTesting()],
      providers: [
        provideNativeDateAdapter(),
        { provide: DriverService, useValue: driverService },
        { provide: MatDialogRef, useValue: dialogRef },
        { provide: MAT_DIALOG_DATA, useValue: data },
      ],
    });
    const fixture = TestBed.createComponent(DriverDialogComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('creates a driver when opened without data', async () => {
    const fixture = await render(null);
    const dialog = fixture.componentInstance;

    expect(fixture.nativeElement.querySelector('h2').textContent).toContain('Új versenyző');
    dialog.form.patchValue({ name: 'Új Pilóta', nationality: 'Hungarian', birthDate: new Date() });
    dialog.submit();

    expect(driverService.createDriver).toHaveBeenCalled();
    expect(driverService.updateDriver).not.toHaveBeenCalled();
    expect(dialogRef.close).toHaveBeenCalledWith(true);
  });

  it('edits the given driver, with the edit limits of today', async () => {
    const fixture = await render({ driver });
    const dialog = fixture.componentInstance;

    expect(fixture.nativeElement.querySelector('h2').textContent).toContain('szerkesztése');
    // 600 races is over the create limit (500); editing has never checked it.
    expect(dialog.form.valid).toBe(true);
    dialog.submit();

    expect(driverService.updateDriver).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'd1', name: 'Max Verstappen', totalRaces: 600 }),
    );
    expect(driverService.createDriver).not.toHaveBeenCalled();
  });
});
