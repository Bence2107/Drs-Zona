import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileDeleteComponent } from './profile-delete.component';
import { translocoTesting } from '../../../../../../i18n/transloco-testing';

describe('ProfileDeleteComponent', () => {
  let component: ProfileDeleteComponent;
  let fixture: ComponentFixture<ProfileDeleteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileDeleteComponent, translocoTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileDeleteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
