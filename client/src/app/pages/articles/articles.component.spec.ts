import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { ArticlesComponent } from './articles.component';
import { ArticleListComponent } from './components/article-list/article-list.component';
import { ArticleService } from '../../services/api/article.service';
import { translocoTesting } from '../../i18n/transloco-testing';

describe('ArticlesComponent', () => {
  it('passes the list kind from the route data to the list', async () => {
    TestBed.configureTestingModule({
      imports: [translocoTesting()],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { data: { kind: 'review' } } } },
        {
          provide: ArticleService,
          useValue: { getAllSummary: vi.fn().mockReturnValue(of({ items: [], totalCount: 0 })) },
        },
      ],
    });

    const fixture = TestBed.createComponent(ArticlesComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const list = fixture.debugElement.children[0].query(
      (el) => el.componentInstance instanceof ArticleListComponent,
    );
    expect(list.componentInstance.kind()).toBe('review');
  });
});
