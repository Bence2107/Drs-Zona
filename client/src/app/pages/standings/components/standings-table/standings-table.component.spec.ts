import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TranslocoService } from '@jsverse/transloco';
import { StandingsStateService } from '../standings-state.service';

import { StandingsTableComponent } from './standings-table.component';
import { translocoTesting } from '../../../../i18n/transloco-testing';

describe('ResultsTableComponent', () => {
  let component: StandingsTableComponent;
  let fixture: ComponentFixture<StandingsTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StandingsTableComponent, translocoTesting()],
      providers: [provideHttpClient(), provideHttpClientTesting(), StandingsStateService],
    }).compileComponents();

    fixture = TestBed.createComponent(StandingsTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('has its column headers in the active language', () => {
    component.state.selectedGrandPrixId.set('gp');
    component.state.isLoading.set(false);
    fixture.detectChanges();
    const headers = () =>
      Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('th')).map((th) =>
        th.textContent?.trim(),
      );
    expect(headers()).toEqual(['Poz.', 'Versenyző', 'Idő/Kül.', 'Pont']);

    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();

    expect(headers()).toEqual(['Pos.', 'Driver', 'Time/Gap', 'Points']);
  });
});
