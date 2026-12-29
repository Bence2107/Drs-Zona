import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeComponent } from './home.component';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { translocoTesting } from '../../i18n/transloco-testing';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent, translocoTesting()],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the welcome cards in the active language', () => {
    component.hasLoaded = true;
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('h1')?.textContent).toBe('Üdvözlünk a DRS Zónában!');
    expect(element.querySelector('img')?.alt).toBe('2024-es Miami Nagydíj - Rajt');

    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();

    expect(element.querySelector('h1')?.textContent).toBe('Welcome to DRS Zone!');
    expect(element.querySelector('img')?.alt).toBe('2024 Miami Grand Prix - Start');
  });
});
