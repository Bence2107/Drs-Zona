import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';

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

  it('says in the active language that there are no comments', () => {
    const text = () => (fixture.nativeElement as HTMLElement).textContent;
    expect(text()).toContain('Még nincs hozzászólásod.');

    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();

    expect(text()).toContain('You have no comments yet.');
  });
});
