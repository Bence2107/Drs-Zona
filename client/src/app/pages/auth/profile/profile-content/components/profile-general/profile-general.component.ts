import { Component, inject, Input } from '@angular/core';
import { UserProfileResponse } from '../../../../../../api/models/user-profile-response';
import { MatCard } from '@angular/material/card';
import { MatList, MatListItem } from '@angular/material/list';
import { MatIcon } from '@angular/material/icon';
import { LocalDatePipe } from '../../../../../../pipes/local-date.pipe';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'app-profile-general',
  imports: [MatCard, MatListItem, MatList, MatIcon, TranslocoDirective],
  providers: [LocalDatePipe],
  templateUrl: './profile-general.component.html',
  styleUrl: './profile-general.component.scss',
})
export class ProfileGeneralComponent {
  @Input() userData: UserProfileResponse | null = null;

  private readonly localDate = inject(LocalDatePipe);

  get profileFields() {
    return [
      { labelKey: 'auth.fields.fullName', value: this.userData?.fullName, icon: 'person' },
      { labelKey: 'auth.fields.username', value: this.userData?.username, icon: 'person' },
      { labelKey: 'auth.fields.email', value: this.userData?.email, icon: 'email' },
      {
        labelKey: 'profile.general.createdAt',
        value: this.localDate.transform(this.userData?.createdAt, 'spacedDateTime'),
        icon: 'calendar_today',
      },
    ];
  }
}
