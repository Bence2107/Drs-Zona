import { Component, Input } from '@angular/core';
import { ArticleListDto } from '../../../api/models/article-list-dto';
import { ArticleCardComponent } from '../../ui/article-card/article-card.component';

@Component({
  selector: 'app-recent-news-list',
  imports: [ArticleCardComponent],
  templateUrl: './recent-news.component.html',
  styleUrl: './recent-news.component.scss',
})
export class RecentNewsComponent {
  @Input() articles: ArticleListDto[] = [];
}
