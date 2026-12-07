import { Directive, ElementRef, inject } from '@angular/core';

/** Grows a textarea with its content while typing. */
@Directive({
  selector: 'textarea[appAutoResize]',
  host: { '(input)': 'resize()' },
})
export class AutoResizeDirective {
  private readonly textarea = inject<ElementRef<HTMLTextAreaElement>>(ElementRef).nativeElement;

  resize(): void {
    // Reset first, otherwise the height could only ever grow.
    this.textarea.style.height = 'auto';
    this.textarea.style.height = this.textarea.scrollHeight + 'px';
  }
}
