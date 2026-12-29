import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommentListComponent } from './comment-list.component';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { translocoTesting } from '../../../i18n/transloco-testing';

describe('CommentListComponent', () => {
  let component: CommentListComponent;
  let fixture: ComponentFixture<CommentListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommentListComponent, translocoTesting()],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CommentListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('asks a visitor to log in, in the active language', () => {
    const prompt = () =>
      (fixture.nativeElement as HTMLElement)
        .querySelector('.offline-state-container p')
        ?.textContent?.replace(/\s+/g, ' ')
        .trim();
    expect(prompt()).toBe('A hozzászóláshoz jelentkezz be!');

    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();

    expect(prompt()).toBe('To comment, log in!');
  });
});
