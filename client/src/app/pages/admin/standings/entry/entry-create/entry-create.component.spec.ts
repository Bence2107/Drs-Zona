import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of } from 'rxjs';

import { EntryCreateComponent } from './entry-create.component';
import { StandingsService } from '../../../../../services/api/standings.service';
import { ChampionshipService } from '../../../../../services/api/championship.service';
import { NotificationService } from '../../../../../services/notification.service';
import { translocoTesting } from '../../../../../i18n/transloco-testing';

describe('EntryCreateComponent', () => {
  let component: EntryCreateComponent;
  let fixture: ComponentFixture<EntryCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EntryCreateComponent, translocoTesting()],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(EntryCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

describe('EntryCreateComponent - saving', () => {
  it('sends the pole flag under the field name the API reads', async () => {
    const insertResults = vi.fn(() => of(undefined));
    TestBed.configureTestingModule({
      imports: [EntryCreateComponent, translocoTesting()],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ gpId: 'gp1' }) } },
        },
        {
          provide: StandingsService,
          useValue: {
            getGrandPrixContext: () =>
              of({
                pointSystem: 'F1',
                availableSessions: ['Futam'],
                driversChampId: 'dc',
                consChampId: 'cc',
              }),
            insertResults,
          },
        },
        {
          provide: ChampionshipService,
          useValue: {
            getDriversByDriversChampionship: () =>
              of([{ id: 'd1', name: 'Pilóta', constructorId: 'c1' }]),
            getConstructorsByConstChampionship: () => of([{ id: 'c1', name: 'Csapat' }]),
          },
        },
        { provide: NotificationService, useValue: { show: vi.fn() } },
      ],
    });
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(EntryCreateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    component.rows.at(0).patchValue({
      driverId: 'd1',
      raceTime: '1:30:00.000',
      lapsCompleted: 57,
      isPole: true,
    });
    component.submit();

    expect(insertResults).toHaveBeenCalledWith(
      expect.objectContaining({
        session: 'Futam',
        results: [expect.objectContaining({ driverId: 'd1', constructorId: 'c1', pole: true })],
      }),
    );
  });
});
