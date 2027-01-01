import { Component, OnInit, inject } from '@angular/core';
import { ProfileHeaderComponent } from './profile-header/profile-header.component';
import { ProfileContentComponent } from './profile-content/profile-content.component';
import { UserProfileResponse } from '../../../api/models/user-profile-response';
import { AuthService } from '../../../services/api/auth.service';
import { ImagePreloadService } from '../../../services/image-preload.service';
import { LoadingStateComponent } from '../../../components/ui/loading-state/loading-state.component';
import { profileAvatar } from '../../../shared/avatar';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'app-profile',
  imports: [
    ProfileHeaderComponent,
    ProfileContentComponent,
    LoadingStateComponent,
    TranslocoDirective,
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
})
export class ProfileComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly imagePreload = inject(ImagePreloadService);

  userData: UserProfileResponse | null = null;
  isLoading = true;

  ngOnInit() {
    this.authService.getMe()?.subscribe((data) => {
      this.userData = data;
      this.imagePreload
        .preload([this.avatarUrl, 'img/user/profile/background.jpg'])
        .then(() => (this.isLoading = false));
    });
  }

  get avatarUrl(): string {
    return profileAvatar(this.authService.currentProfile());
  }
}
