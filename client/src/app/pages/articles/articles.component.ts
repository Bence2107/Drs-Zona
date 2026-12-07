import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  ArticleListComponent,
  ArticleListKind,
} from './components/article-list/article-list.component';

@Component({
  selector: 'app-articles',
  imports: [ArticleListComponent],
  templateUrl: './articles.component.html',
  styleUrl: './articles.component.scss',
})
export class ArticlesComponent {
  // Set per route in app.routes.ts: /news lists news, /reviews lists reviews.
  protected readonly kind: ArticleListKind = inject(ActivatedRoute).snapshot.data['kind'];
}
