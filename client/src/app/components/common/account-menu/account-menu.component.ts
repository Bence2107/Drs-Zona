import { Component, inject, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import { MatDivider } from '@angular/material/list';
import {
  MatAccordion,
  MatExpansionPanel,
  MatExpansionPanelHeader,
  MatExpansionPanelTitle,
} from '@angular/material/expansion';
import { TranslocoDirective } from '@jsverse/transloco';
import { AuthService } from '../../../services/api/auth.service';
import { Language, LANGUAGES, LanguageService } from '../../../services/language.service';
import { THEMES, ThemePreference, ThemeService } from '../../../services/theme.service';
import { profileAvatar } from '../../../shared/avatar';

/** The right-hand menu on narrow screens: account entries when logged in, language and theme. */
@Component({
  selector: 'app-account-menu',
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
  templateUrl: './account-menu.component.html',
  styleUrl: './account-menu.component.scss',
})
export class AccountMenuComponent {
  private readonly authService = inject(AuthService);
  private readonly languageService = inject(LanguageService);
  private readonly themeService = inject(ThemeService);

  /** Emitted when an entry is chosen, so the menu around it can close. */
  readonly navigated = output<void>();

  // A copy: under the unit-test build the shared array assigned as is reads back as undefined.
  protected readonly languages = [...LANGUAGES];
  protected readonly themes = [...THEMES];
  protected readonly language = this.languageService.language;
  protected readonly themePreference = this.themeService.preference;

  protected get username(): string | null {
    return this.authService.currentProfile()?.username ?? null;
  }

  protected get avatarUrl(): string {
    return profileAvatar(this.authService.currentProfile());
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
