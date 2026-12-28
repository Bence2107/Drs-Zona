import { Component, inject, input, OnInit, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import { MatDivider } from '@angular/material/list';
import {
  MatAccordion,
  MatExpansionPanel,
  MatExpansionPanelHeader,
  MatExpansionPanelTitle,
} from '@angular/material/expansion';
import { AuthService } from '../../../services/api/auth.service';
import { SeriesService } from '../../../services/api/series.service';
import { SeriesListDto } from '../../../api/models/series-list-dto';
import { NAV_LINKS } from '../../../shared/nav-links';
import { Language, LANGUAGES, LanguageService } from '../../../services/language.service';
import { THEMES, ThemePreference, ThemeService } from '../../../services/theme.service';
import { TranslocoDirective } from '@jsverse/transloco';

/** The contents of the side menu: main links, user menu and settings on narrow screens, series, official sites. */
@Component({
  selector: 'app-sidenav',
  imports: [
    RouterLink,
    RouterLinkActive,
    MatIcon,
    MatDivider,
    MatAccordion,
    MatExpansionPanel,
    MatExpansionPanelHeader,
    MatExpansionPanelTitle,
    TranslocoDirective,
  ],
  templateUrl: './sidenav.component.html',
  styleUrl: './sidenav.component.scss',
})
export class SidenavComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly seriesService = inject(SeriesService);
  private readonly languageService = inject(LanguageService);
  private readonly themeService = inject(ThemeService);

  /** Below 990px the menu floats over the page and shows the main links itself. */
  readonly mobileOverlay = input(false);
  /** Below 1280px the sidenav also offers the user menu. */
  readonly smallScreen = input(false);

  /** Emitted when an entry is chosen, so the overlay menu can close. */
  readonly navigated = output<void>();

  // A copy: under the unit-test build the shared array assigned as is reads back as undefined.
  protected readonly navLinks = [...NAV_LINKS];
  protected readonly languages = [...LANGUAGES];
  protected readonly themes = [...THEMES];
  protected readonly language = this.languageService.language;
  protected readonly themePreference = this.themeService.preference;
  protected seriesList: SeriesListDto[] | null = null;

  ngOnInit() {
    this.seriesService.getSeriesList().subscribe((data) => {
      this.seriesList = data;
    });
  }

  protected get username(): string | null {
    return this.authService.currentProfile()?.username ?? null;
  }

  protected isLoggedIn() {
    return this.authService.isLoggedIn();
  }

  protected isAuthor(): boolean {
    return this.authService.currentProfile()?.role === 'Author';
  }

  protected logout() {
    return this.authService.logout();
  }

  protected setLanguage(language: Language): void {
    this.languageService.use(language);
  }

  protected setTheme(preference: ThemePreference): void {
    this.themeService.use(preference);
  }
}
