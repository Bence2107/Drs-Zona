import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { NEVER, of, throwError } from 'rxjs';
import { PageEvent } from '@angular/material/paginator';

import { ArticleListComponent, ArticleListKind } from './article-list.component';
import { ArticleService } from '../../../../services/api/article.service';
import { translocoTesting } from '../../../../i18n/transloco-testing';

describe('ArticleListComponent', () => {
  let articleService: {
    getAllArticles: ReturnType<typeof vi.fn>;
    getAllSummary: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    articleService = {
      getAllArticles: vi.fn().mockReturnValue(of({ items: [], totalCount: 0 })),
      getAllSummary: vi.fn().mockReturnValue(of({ items: [], totalCount: 0 })),
    };

    TestBed.configureTestingModule({
      imports: [translocoTesting()],
      providers: [
        { provide: ArticleService, useValue: articleService },
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });
  });

  async function render(kind: ArticleListKind) {
    const fixture = TestBed.createComponent(ArticleListComponent);
    fixture.componentRef.setInput('kind', kind);
    fixture.detectChanges();
    // Articles render only after their images are preloaded
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it('US-01 AC1: shows the progress bar until the first page arrives', async () => {
    articleService.getAllArticles.mockReturnValue(NEVER);

    const fixture = await render('news');

    expect(fixture.debugElement.query(By.css('mat-progress-bar'))).toBeTruthy();
  });

  it('US-01 AC2: shows the error component when the server fails', async () => {
    articleService.getAllArticles.mockReturnValue(throwError(() => new Error('Server error')));

    const fixture = await render('news');

    expect(fixture.debugElement.query(By.css('app-error-display'))).toBeTruthy();
  });

  it('US-02 AC1: shows a card for each loaded article', async () => {
    articleService.getAllArticles.mockReturnValue(
      of({ items: [{ id: '1', title: 'News 1', lead: 'Lead' }], totalCount: 1 }),
    );

    const fixture = await render('news');

    const cards = fixture.debugElement.queryAll(By.css('app-article-card'));
    expect(cards.length).toBe(1);
    expect(cards[0].nativeElement.textContent).toContain('News 1');
  });

  it('keeps the news page in the URL', async () => {
    const fixture = await render('news');
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    fixture.componentInstance.onPageChange({ pageIndex: 1, pageSize: 10 } as PageEvent);

    expect(navigate).toHaveBeenCalledWith(
      [],
      expect.objectContaining({ queryParams: { page: 1, size: 10 } }),
    );
  });

  it('loads reviews from the summary endpoint and pages them locally', async () => {
    const fixture = await render('review');
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');

    fixture.componentInstance.onPageChange({ pageIndex: 1, pageSize: 10 } as PageEvent);

    expect(articleService.getAllArticles).not.toHaveBeenCalled();
    expect(articleService.getAllSummary).toHaveBeenLastCalledWith(1, 10, undefined);
    expect(navigate).not.toHaveBeenCalled();
  });
});
