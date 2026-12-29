import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TranslocoService } from '@jsverse/transloco';
import { StandingsStateService } from '../standings-state.service';

import { StandingsFiltersComponent } from './standings-filters.component';
import { translocoTesting } from '../../../../i18n/transloco-testing';

describe('ResultsFiltersComponent', () => {
  let component: StandingsFiltersComponent;
  let fixture: ComponentFixture<StandingsFiltersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StandingsFiltersComponent, translocoTesting()],
      providers: [provideHttpClient(), provideHttpClientTesting(), StandingsStateService],
    }).compileComponents();

    fixture = TestBed.createComponent(StandingsFiltersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the picked session in the active language but requests it by its API name', async () => {
    const element = fixture.nativeElement as HTMLElement;
    const picked = () =>
      Array.from(element.querySelectorAll('.mat-mdc-select-value-text')).map((e) =>
        e.textContent?.trim(),
      );
    component.state.selectedGrandPrixId.set('gp');
    component.state.sessions.set(['Sprint Időmérő', 'Futam', 'Practice']);
    component.state.loadResults('Futam');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(picked()).toEqual(['Futam']);

    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(picked()).toEqual(['Race']);
    expect(element.querySelector('mat-label')?.textContent).toBe('Season');
    const request = TestBed.inject(HttpTestingController).expectOne((r) =>
      decodeURIComponent(r.urlWithParams).includes('Futam'),
    );
    expect(request.request.method).toBe('GET');
  });
});
