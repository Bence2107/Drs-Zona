import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { AuthService } from './auth.service';
import { translocoTesting } from '../../i18n/transloco-testing';
import { NotificationService } from '../notification.service';

describe('AuthServiceService', () => {
  let service: AuthService;
  let http: HttpTestingController;
  const show = vi.fn();

  beforeEach(() => {
    show.mockReset();
    TestBed.configureTestingModule({
      imports: [translocoTesting()],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: NotificationService, useValue: { show } },
      ],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('tells the user and calls the API on logout', () => {
    service.logout();

    expect(show).toHaveBeenCalledWith('Kijelentkezve');
    http.expectOne((req) => req.url.endsWith('/api/Auth/logout')).flush(null);
    http.verify();
  });
});
