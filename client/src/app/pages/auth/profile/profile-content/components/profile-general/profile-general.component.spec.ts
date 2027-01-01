import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';

import { ProfileGeneralComponent } from './profile-general.component';
import { translocoTesting } from '../../../../../../i18n/transloco-testing';

describe('ProfileGeneralComponent', () => {
  let component: ProfileGeneralComponent;
  let fixture: ComponentFixture<ProfileGeneralComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileGeneralComponent, translocoTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileGeneralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('labels the fields in the active language', () => {
    const labels = () =>
      Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.field-label')).map(
        (label) => label.textContent?.trim(),
      );
    expect(labels()).toEqual(['Teljes név:', 'Felhasználónév:', 'Email cím:', 'Létrehozva:']);

    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();

    expect(labels()).toEqual(['Full name:', 'Username:', 'Email address:', 'Created:']);
  });
});
