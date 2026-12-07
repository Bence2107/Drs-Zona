import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './components/common/header/header.component';
import { MatSidenav, MatSidenavContainer, MatSidenavContent } from '@angular/material/sidenav';
import { MatIcon } from '@angular/material/icon';
import { BreakpointObserver } from '@angular/cdk/layout';

import { MatIconButton } from '@angular/material/button';
import { AuthService } from './services/api/auth.service';
import { SidenavComponent } from './components/common/sidenav/sidenav.component';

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
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  title = 'drs-zona';
  isSmallScreen = false;
  isMobileOverlay = false;

  constructor(
    private breakpointObserver: BreakpointObserver,
    private authService: AuthService,
  ) {
    this.authService.loadProfile();
  }

  ngOnInit() {
    this.breakpointObserver.observe(['(max-width: 1280px)']).subscribe((result) => {
      this.isSmallScreen = result.matches;
    });

    this.breakpointObserver.observe(['(max-width: 990px)']).subscribe((result) => {
      this.isMobileOverlay = result.matches;
    });
  }
}
