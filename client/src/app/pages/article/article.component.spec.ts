import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ArticleComponent } from './article.component';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { ConfirmDialogComponent } from '../../components/dialogs/confirmdialog/confirm-dialog.component';
import { translocoTesting } from '../../i18n/transloco-testing';

describe('ArticleComponent', () => {
  let component: ArticleComponent;
  let fixture: ComponentFixture<ArticleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArticleComponent, translocoTesting()],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        // The component falls back to the news list when the article cannot be loaded
        provideRouter([{ path: 'news', children: [] }]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ArticleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('asks for confirmation in the active language before deleting', () => {
    const open = vi
      .spyOn(TestBed.inject(MatDialog), 'open')
      .mockReturnValue({ afterClosed: () => of(false) } as MatDialogRef<unknown>);
    TestBed.inject(TranslocoService).setActiveLang('en');

    component.deleteArticle();

    expect(open).toHaveBeenCalledWith(ConfirmDialogComponent, {
      data: {
        title: 'Delete article',
        message: 'Are you sure you want to delete this article? This cannot be undone.',
      },
    });
  });
});
