import { Component, OnInit, viewChild, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './components/common/header/header.component';
import { MatSidenav, MatSidenavContainer, MatSidenavContent } from '@angular/material/sidenav';
import { MatIcon } from '@angular/material/icon';
import { BreakpointObserver } from '@angular/cdk/layout';

import { MatIconButton } from '@angular/material/button';
import { AuthService } from './services/api/auth.service';
import { SidenavComponent } from './components/common/sidenav/sidenav.component';
import { AccountMenuComponent } from './components/common/account-menu/account-menu.component';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    HeaderComponent,
    MatSidenavContainer,
    MatSidenav,
    MatIcon,
    MatSidenavContent,
    MatIconButton,
    SidenavComponent,
    AccountMenuComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly authService = inject(AuthService);

  title = 'drs-zona';
  isSmallScreen = false;
  isMobileOverlay = false;

  private readonly accountDrawer = viewChild<MatSidenav>('accountDrawer');

  constructor() {
    this.authService.loadProfile();
  }

  ngOnInit() {
    this.breakpointObserver.observe(['(max-width: 1280px)']).subscribe((result) => {
      this.isSmallScreen = result.matches;
      // Above 1280px the header menus take over, and the drawer has no button to close it
      if (!result.matches) this.accountDrawer()?.close();
    });

    this.breakpointObserver.observe(['(max-width: 990px)']).subscribe((result) => {
      this.isMobileOverlay = result.matches;
    });
  }
}
