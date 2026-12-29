import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileCommentsComponent } from './profile-comments.component';
import { translocoTesting } from '../../../../../../i18n/transloco-testing';

describe('ProfileCommentsComponent', () => {
  let component: ProfileCommentsComponent;
  let fixture: ComponentFixture<ProfileCommentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileCommentsComponent, translocoTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileCommentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
