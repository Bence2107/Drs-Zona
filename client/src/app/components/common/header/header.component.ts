import {
  Component,
  computed,
  EventEmitter,
  inject,
  input,
  OnInit,
  Output,
  output,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatButton, MatIconButton } from '@angular/material/button';

import { MatIcon } from '@angular/material/icon';
import { isActive, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatTooltip } from '@angular/material/tooltip';
import { AuthService } from '../../../services/api/auth.service';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatDivider } from '@angular/material/list';
import { ConnectionService } from '../../../services/api/connection-service.service';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { profileAvatar } from '../../../shared/avatar';
import { NAV_LINKS } from '../../../shared/nav-links';
import { THEMES, ThemePreference, ThemeService } from '../../../services/theme.service';
import { Language, LANGUAGES, LanguageService } from '../../../services/language.service';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'app-header',
  imports: [
    MatIcon,
    RouterLink,
    RouterLinkActive,
    MatButton,
    MatTooltip,
    MatIconButton,
    MatMenu,
    MatMenuItem,
    MatDivider,
    MatMenuTrigger,
    MatProgressSpinner,
    TranslocoDirective,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnInit {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly authService = inject(AuthService);
  private readonly connectionService = inject(ConnectionService);

  // A copy: under the unit-test build the shared array assigned as is reads back as undefined.
  protected readonly navLinks = [...NAV_LINKS];
  private readonly themeService = inject(ThemeService);
  private readonly languageService = inject(LanguageService);

  protected readonly languages = [...LANGUAGES];
  protected readonly themes = [...THEMES];
  protected readonly language = this.languageService.language;
  protected readonly themePreference = this.themeService.preference;
  protected readonly isDarkMode = computed(() => this.themeService.theme() === 'dark');
  protected readonly isProfilePage = isActive('/profile', inject(Router));

  @Output() toggleSidenav = new EventEmitter<void>();
  /** Up to 1280px the account entries and settings live in a drawer instead of header menus. */
  readonly toggleAccountMenu = output<void>();
  readonly accountMenuOpen = input(false);

  protected readonly isCompact = toSignal(
    inject(BreakpointObserver)
      .observe('(max-width: 1280px)')
      .pipe(map((state) => state.matches)),
    { initialValue: false },
  );
  isScreenSmall = false;

  isAuthLoading = true;
  isServerAlive = false;
  isAvatarLoading = true;

  constructor() {
    this.breakpointObserver.observe(['(max-width: 990px)']).subscribe((result) => {
      this.isScreenSmall = result.matches;
    });
  }

  onAvatarLoad() {
    this.isAvatarLoading = false;
  }

  onAvatarError() {
    this.isAvatarLoading = false;
  }

  get showSpinner(): boolean {
    return this.isAuthLoading || (this.canShowUserMenu() && this.isAvatarLoading);
  }

  canShowUserMenu(): boolean {
    return (
      !this.isAuthLoading &&
      this.isLoggedIn() &&
      this.isServerAlive &&
      !this.isScreenSmall &&
      this.hasProfileData
    );
  }

  ngOnInit(): void {
    this.verifyServerAndAuth();
  }

  private verifyServerAndAuth(): void {
    this.connectionService.checkConnection().subscribe({
      next: () => {
        this.isServerAlive = true;
        this.isAuthLoading = false;

        if (!this.isLoggedIn()) {
          this.isAvatarLoading = false;
        }
      },
      error: () => {
        this.isServerAlive = false;
        this.isAuthLoading = false;
        this.isAvatarLoading = false;
      },
    });
  }

  toggleSidebar() {
    this.toggleSidenav.emit();
  }

  protected setLanguage(language: Language): void {
    this.languageService.use(language);
  }

  protected setTheme(preference: ThemePreference): void {
    this.themeService.use(preference);
  }

  isLoggedIn() {
    return this.authService.isLoggedIn();
  }

  logout() {
    return this.authService.logout();
  }

  get username(): string | null {
    return this.authService.currentProfile()?.username ?? null;
  }

  get hasProfileData(): boolean {
    return !!this.authService.currentProfile();
  }

  get avatarUrl(): string {
    return profileAvatar(this.authService.currentProfile());
  }

  isAuthor(): boolean {
    return this.authService.currentProfile()?.role === 'Author';
  }
}
