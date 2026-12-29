import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';

import { CommentItemComponent } from './comment-item.component';
import { UIComment } from '../../../../models/ui-comment';
import { translocoTesting } from '../../../../i18n/transloco-testing';

describe('CommentItemComponent', () => {
  let component: CommentItemComponent;
  let fixture: ComponentFixture<CommentItemComponent>;

  const comment = {
    id: '1',
    content: 'Comment',
    username: 'user',
    upVotes: 0,
    downVotes: 0,
    loadingReplies: false,
  } as UIComment;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommentItemComponent, translocoTesting()],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CommentItemComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('comment', comment);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the reply count in the active language and leaves the comment as it is', async () => {
    fixture.componentRef.setInput('comment', {
      ...comment,
      content: 'Szép verseny',
      replyCount: 3,
    });
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const toggle = () => element.querySelector('.show-replies-btn')?.textContent;
    expect(toggle()).toContain('3 válasz');

    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();

    expect(toggle()).toContain('Replies (3)');
    expect(element.querySelector('.comment-body')?.textContent).toContain('Szép verseny');
  });
});
