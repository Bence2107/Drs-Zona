import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PollListComponent } from './polls-list.component';
import { translocoTesting } from '../../../i18n/transloco-testing';

describe('PollsListComponent', () => {
  let component: PollListComponent;
  let fixture: ComponentFixture<PollListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PollListComponent, translocoTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(PollListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the shared empty state when there are no polls', async () => {
    await fixture.whenStable();
    const empty = (fixture.nativeElement as HTMLElement).querySelector('app-empty-state');

    expect(empty?.textContent).toContain('Jelenleg nem található szavazás.');
  });
});
