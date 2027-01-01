import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';

import { ProfileContentComponent } from './profile-content.component';
import { translocoTesting } from '../../../../i18n/transloco-testing';

describe('ProfileContentComponent', () => {
  let component: ProfileContentComponent;
  let fixture: ComponentFixture<ProfileContentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileContentComponent, translocoTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileContentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('names the tabs in the active language', () => {
    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent;
    for (const name of [
      'My details',
      'Edit profile',
      'My comments',
      'My polls',
      'Delete profile',
    ]) {
      expect(text).toContain(name);
    }
  });
});
