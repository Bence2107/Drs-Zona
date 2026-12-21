import { formatDate } from '@angular/common';
import { inject, Pipe, PipeTransform } from '@angular/core';
import { Language, LanguageService } from '../services/language.service';

const FORMATS = {
  longDateTime: { hu: 'yyyy. MMMM d. – HH:mm', en: 'd MMMM yyyy, HH:mm' },
  spacedDateTime: { hu: 'yyyy. MM. dd. HH:mm', en: 'dd/MM/yyyy HH:mm' },
  dateTime: { hu: 'yyyy.MM.dd HH:mm', en: 'dd/MM/yyyy HH:mm' },
  date: { hu: 'yyyy.MM.dd', en: 'dd/MM/yyyy' },
  mediumDate: { hu: 'yyyy. MMM d.', en: 'd MMM yyyy' },
  dayMonth: { hu: 'MMM d.', en: 'd MMM' },
} satisfies Record<string, Record<Language, string>>;

export type LocalDateFormat = keyof typeof FORMATS;

@Pipe({ name: 'localDate', pure: false })
export class LocalDatePipe implements PipeTransform {
  private readonly languageService = inject(LanguageService);

  transform(value: string | Date | null | undefined, format: LocalDateFormat): string | null {
    if (!value) return null;

    return formatDate(
      value,
      FORMATS[format][this.languageService.language()],
      this.languageService.locale(),
    );
  }
}
