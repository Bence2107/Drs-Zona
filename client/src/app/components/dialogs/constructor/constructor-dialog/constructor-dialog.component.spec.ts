import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { of } from 'rxjs';

import { ConstructorDialogComponent } from './constructor-dialog.component';
import { ConstructorsService } from '../../../../services/api/constructors.service';
import { BrandsService } from '../../../../services/api/brands.service';
import { ConstructorDetailDto } from '../../../../api/models/constructor-detail-dto';
import { translocoTesting } from '../../../../i18n/transloco-testing';

describe('ConstructorDialogComponent', () => {
  const team: ConstructorDetailDto = {
    id: 'c1',
    brandId: 'b1',
    name: 'Red Bull Racing',
    nickname: 'Red Bull',
    foundedYear: 2005,
    headQuarters: 'Milton Keynes',
    teamChief: 'Laurent Mekies',
    technicalChief: 'Pierre Waché',
    championships: 6,
    totalWins: 600,
    totalPodiums: 300,
    seasons: 21,
  };

  let constructorService: {
    createConstructor: ReturnType<typeof vi.fn>;
    updateConstructor: ReturnType<typeof vi.fn>;
  };

  async function render(data: unknown) {
    constructorService = {
      createConstructor: vi.fn(() => of({})),
      updateConstructor: vi.fn(() => of({})),
    };
    TestBed.configureTestingModule({
      imports: [translocoTesting()],
      providers: [
        { provide: ConstructorsService, useValue: constructorService },
        { provide: BrandsService, useValue: { getAllBrands: () => of([]) } },
        { provide: MatDialogRef, useValue: { close: vi.fn() } },
        { provide: MAT_DIALOG_DATA, useValue: data },
      ],
    });
    const fixture = TestBed.createComponent(ConstructorDialogComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('creates a constructor when opened without data, also with an empty data object', async () => {
    for (const data of [null, {}]) {
      TestBed.resetTestingModule();
      const fixture = await render(data);

      expect(fixture.componentInstance.isEdit).toBe(false);
      expect(fixture.nativeElement.querySelector('h2').textContent).toContain('Új konstruktőr');
    }
  });

  it('sends a valid new constructor to the create endpoint', async () => {
    const fixture = await render(null);
    const dialog = fixture.componentInstance;

    dialog.form.patchValue({
      brandId: 'b1',
      name: 'Új Csapat',
      nickname: 'Új',
      foundedYear: 2020,
      headQuarters: 'Budapest',
      teamChief: 'Főnök',
      technicalChief: 'Mérnök',
    });
    dialog.submit();

    expect(constructorService.createConstructor).toHaveBeenCalled();
    expect(constructorService.updateConstructor).not.toHaveBeenCalled();
  });

  it('edits the given constructor, with the edit limits of today', async () => {
    const fixture = await render({ team });
    const dialog = fixture.componentInstance;

    expect(fixture.nativeElement.querySelector('h2').textContent).toContain('szerkesztése');
    // 600 wins is over the create limit (500); editing has never checked it.
    expect(dialog.form.valid).toBe(true);
    dialog.submit();

    expect(constructorService.updateConstructor).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'c1', name: 'Red Bull Racing', wins: 600 }),
    );
    expect(constructorService.createConstructor).not.toHaveBeenCalled();
  });
});
