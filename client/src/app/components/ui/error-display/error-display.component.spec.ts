import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';

import { ErrorDisplayComponent } from './error-display.component';
import { translocoTesting } from '../../../i18n/transloco-testing';

describe('ErrorDisplayComponent', () => {
  let component: ErrorDisplayComponent;
  let fixture: ComponentFixture<ErrorDisplayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ErrorDisplayComponent, translocoTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ErrorDisplayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('says that the server is unavailable in the active language', () => {
    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('A szerver jelenleg nem elérhető');
    expect(element.textContent).toContain('Próbáld újra később, vagy ellenőrizd a kapcsolatot.');
    expect(element.querySelector('button')?.textContent).toContain('Újrapróbálkozás');

    TestBed.inject(TranslocoService).setActiveLang('en');
    fixture.detectChanges();

    expect(element.textContent).toContain('The server is currently unavailable');
    expect(element.textContent).toContain('Try again later or check your connection.');
    expect(element.querySelector('button')?.textContent).toContain('Try again');
  });

  it('shows the given title and message instead', () => {
    fixture.componentRef.setInput('title', 'Cím');
    fixture.componentRef.setInput('message', 'Üzenet');
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('h2')?.textContent).toBe('Cím');
    expect(element.querySelector('p')?.textContent).toBe('Üzenet');
  });
});
