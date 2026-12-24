import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { LanguageService } from '../services/language.service';
import { LocalDateFormat, LocalDatePipe } from './local-date.pipe';

@Component({
  imports: [LocalDatePipe],
  template: `{{ date | localDate: 'longDateTime' }}`,
})
class HostComponent {
  readonly date = '2026-03-05T14:30:00';
}

describe('LocalDatePipe', () => {
  beforeEach(() => {
    localStorage.setItem('language', 'hu');
    TestBed.configureTestingModule({ providers: [LocalDatePipe] });
  });

  afterEach(() => localStorage.clear());

  it.each<[LocalDateFormat, string, string]>([
    ['longDateTime', '2026. március 5. – 14:30', '5 March 2026, 14:30'],
    ['spacedDateTime', '2026. 03. 05. 14:30', '05/03/2026 14:30'],
    ['dateTime', '2026.03.05 14:30', '05/03/2026 14:30'],
    ['date', '2026.03.05', '05/03/2026'],
    ['mediumDate', '2026. márc. 5.', '5 Mar 2026'],
    ['dayMonth', 'márc. 5.', '5 Mar'],
  ])('formats %s in both languages', (format, hungarian, english) => {
    const pipe = TestBed.inject(LocalDatePipe);
    expect(pipe.transform('2026-03-05T14:30:00', format)).toBe(hungarian);

    TestBed.inject(LanguageService).use('en');

    expect(pipe.transform('2026-03-05T14:30:00', format)).toBe(english);
  });

  it.each([null, undefined, ''])('shows nothing for %j', (value) => {
    expect(TestBed.inject(LocalDatePipe).transform(value, 'date')).toBeNull();
  });

  it('updates a rendered date when the language changes', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toBe('2026. március 5. – 14:30');

    TestBed.inject(LanguageService).use('en');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toBe('5 March 2026, 14:30');
  });
});
