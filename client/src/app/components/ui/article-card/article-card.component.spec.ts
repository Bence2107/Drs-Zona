import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ArticleCardComponent } from './article-card.component';
import { ArticleListDto } from '../../../api/models/article-list-dto';

describe('ArticleCardComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  async function render(article: ArticleListDto, size?: 'lg' | 'md') {
    const fixture = TestBed.createComponent(ArticleCardComponent);
    fixture.componentRef.setInput('article', article);
    if (size) fixture.componentRef.setInput('size', size);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the article', async () => {
    const el = await render({
      slug: 'monza',
      title: 'Monza',
      lead: 'Bevezető',
      tag: 'F1',
      primaryImageUrl: '/uploads/monza.jpg',
    });

    expect(el.querySelector('.news-label')?.textContent).toBe('Monza');
    expect(el.querySelector('.news-desc')?.textContent).toBe('Bevezető');
    expect(el.querySelector('img')?.getAttribute('src')).toBe('/uploads/monza.jpg');
    expect(el.querySelector('app-series-tag')?.textContent).toBe('F1');
    expect(el.classList).not.toContain('md');
  });

  it('falls back to the placeholder image and has no tag when none is set', async () => {
    const el = await render({ slug: 'x', title: 'X' }, 'md');

    expect(el.querySelector('img')?.getAttribute('src')).toBe('img/articles/image-not-found.png');
    expect(el.querySelector('app-series-tag')).toBeNull();
    expect(el.classList).toContain('md');
  });
});
