import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { StandingsStateService } from './standings-state.service';

describe('StandingsStateService', () => {
  let service: StandingsStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [StandingsStateService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(StandingsStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it.each([
    ['Formula 1', 'Időmérő', ['position', 'driver', 'q1', 'q2', 'q3']],
    ['Formula 1', 'Sprint Időmérő', ['position', 'driver', 'q1', 'q2', 'q3']],
    ['Formula 2', 'Időmérő', ['position', 'driver', 'time', 'laps']],
    ['Formula 1', 'Futam', ['position', 'driver', 'time', 'points']],
    ['Formula 1', null, ['position', 'driver', 'time', 'points']],
  ])('picks the result columns for %s and session %s', (name, session, columns) => {
    service.seriesList.set([{ id: '1', name }]);
    service.selectedSeriesId.set('1');
    service.selectedSession.set(session);

    expect(service.raceColumns()).toEqual(columns);
  });
});
