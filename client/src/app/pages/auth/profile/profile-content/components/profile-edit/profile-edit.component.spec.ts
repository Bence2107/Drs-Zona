import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatTabGroupHarness } from '@angular/material/tabs/testing';
import { TranslocoService } from '@jsverse/transloco';

import { ProfileEditComponent } from './profile-edit.component';
import { translocoTesting } from '../../../../../../i18n/transloco-testing';

describe('ProfileEditComponent', () => {
  let component: ProfileEditComponent;
  let fixture: ComponentFixture<ProfileEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileEditComponent, translocoTesting()],
      providers: [
        // jsdom never fires the transition events that a tab waits for before it shows its content
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows both forms in the active language', async () => {
    const text = () => (fixture.nativeElement as HTMLElement).textContent;
    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();
    expect(text()).toContain('Personal details');

    const tabs = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatTabGroupHarness);
    await tabs.selectTab({ label: 'Change password' });

    expect(text()).toContain('Security settings');
    expect(text()).toContain('Confirm new password');
    expect(text()).not.toMatch(/[áéíóöőúüű]/i);
  });

  it('reports different passwords in the active language', () => {
    TestBed.inject(TranslocoService).setActiveLang('en');
    component.passwordForm.setValue({
      currentPassword: 'old-password',
      newPassword: 'new-password',
      confirmPassword: 'other-password',
    });

    component.onUpdatePassword();

    expect(component.passConfirmPassword.errors).toEqual({
      serverError: 'The two passwords do not match',
    });
  });
});
