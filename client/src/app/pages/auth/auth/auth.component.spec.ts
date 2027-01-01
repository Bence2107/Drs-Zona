import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatTabGroupHarness } from '@angular/material/tabs/testing';
import { Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';

import { AuthComponent } from './auth.component';
import { translocoTesting } from '../../../i18n/transloco-testing';
import { AuthService } from '../../../services/api/auth.service';
import { ConnectionService } from '../../../services/api/connection-service.service';
import { NotificationService } from '../../../services/notification.service';

describe('AuthComponent', () => {
  let component: AuthComponent;
  let fixture: ComponentFixture<AuthComponent>;
  const login = vi.fn(() => of(undefined));
  const show = vi.fn();

  beforeEach(async () => {
    vi.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [AuthComponent, translocoTesting()],
      providers: [
        // jsdom never fires the transition events that a tab waits for before it shows its content
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
        { provide: ConnectionService, useValue: { checkConnection: () => of({}) } },
        { provide: AuthService, useValue: { login } },
        { provide: NotificationService, useValue: { show } },
        { provide: Router, useValue: { navigate: vi.fn() } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AuthComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  const text = () => (fixture.nativeElement as HTMLElement).textContent;

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the login and register forms in the active language', async () => {
    expect(text()).toContain('Üdvözlünk újra!');

    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(text()).toContain('Welcome back!');
    expect(text()).toContain('Email address');

    const tabs = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatTabGroupHarness);
    await tabs.selectTab({ label: 'Register' });
    expect(text()).toContain('Create an account');
    expect(text()).toContain('Full name');
    expect(text()).not.toMatch(/[áéíóöőúüű]|auth\./i);
  });

  it('fills the length limits into the validation messages', () => {
    TestBed.inject(TranslocoService).setActiveLang('en');
    component.loginPassword.setValue('short');
    component.loginPassword.markAsTouched();
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();

    expect(text()).toContain('The password must be at least 8 characters long');
  });

  it('confirms the login in the active language', () => {
    TestBed.inject(TranslocoService).setActiveLang('en');
    component.loginForm.setValue({ email: 'user@example.com', password: 'password' });

    component.login();

    expect(show).toHaveBeenCalledWith('Logged in successfully');
  });
});
