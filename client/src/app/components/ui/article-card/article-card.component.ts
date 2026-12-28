import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { MatCard, MatCardContent, MatCardImage } from '@angular/material/card';
import { ArticleListDto } from '../../../api/models/article-list-dto';
import { SeriesTagComponent } from '../series-tag/series-tag.component';
import { LocalDatePipe } from '../../../pipes/local-date.pipe';

@Component({
  selector: 'app-article-card',
  imports: [
    LocalDatePipe,
    RouterLink,
    MatCard,
    MatCardContent,
    MatCardImage,
    SeriesTagComponent,
    TranslocoDirective,
  ],
  templateUrl: './article-card.component.html',
  styleUrl: './article-card.component.scss',
  host: { '[class.md]': "size() === 'md'" },
})
export class ArticleCardComponent {
  readonly article = input.required<ArticleListDto>();
  /** `lg` for the news and review lists, `md` for the smaller recent news grid. */
  readonly size = input<'lg' | 'md'>('lg');
}
