import { Component, inject, Input } from '@angular/core';
import { UserProfileResponse } from '../../../../../../api/models/user-profile-response';
import { MatCard } from '@angular/material/card';
import { MatList, MatListItem } from '@angular/material/list';
import { MatIcon } from '@angular/material/icon';
import { LocalDatePipe } from '../../../../../../pipes/local-date.pipe';

@Component({
  selector: 'app-profile-general',
  imports: [MatCard, MatListItem, MatList, MatIcon],
  providers: [LocalDatePipe],
  templateUrl: './profile-general.component.html',
  styleUrl: './profile-general.component.scss',
})
export class ProfileGeneralComponent {
  @Input() userData: UserProfileResponse | null = null;

  private readonly localDate = inject(LocalDatePipe);

  get profileFields() {
    return [
      { label: 'Teljes név:', value: this.userData?.fullName, icon: 'person' },
      { label: 'Felhasználónév:', value: this.userData?.username, icon: 'person' },
      { label: 'Email Cím:', value: this.userData?.email, icon: 'email' },
      {
        label: 'Létrehozva:',
        value: this.localDate.transform(this.userData?.createdAt, 'spacedDateTime'),
        icon: 'calendar_today',
      },
    ];
  }
}
