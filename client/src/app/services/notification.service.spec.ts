import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';

import { NotificationService } from './notification.service';
import { CustomSnackbarComponent } from '../components/ui/custom-snackbar/custom-snackbar.component';

describe('NotificationService', () => {
  let service: NotificationService;
  const openFromComponent = vi.fn();

  beforeEach(() => {
    openFromComponent.mockReset();
    TestBed.configureTestingModule({
      providers: [{ provide: MatSnackBar, useValue: { openFromComponent } }],
    });
    service = TestBed.inject(NotificationService);
  });

  it('opens the custom snackbar and leaves the default action label to it', () => {
    service.show('Mentve');

    expect(openFromComponent).toHaveBeenCalledWith(CustomSnackbarComponent, {
      data: { message: 'Mentve', actionLabel: undefined },
      duration: 3000,
      horizontalPosition: 'center',
    });
  });

  it('passes a custom action label', () => {
    service.show('Hiba', 'OK');

    expect(openFromComponent).toHaveBeenCalledWith(
      CustomSnackbarComponent,
      expect.objectContaining({ data: { message: 'Hiba', actionLabel: 'OK' } }),
    );
  });
});
