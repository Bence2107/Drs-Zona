import { Component, input, output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';

/** A clickable image area that picks a file and shows the uploaded image. */
@Component({
  selector: 'app-image-upload-slot',
  imports: [MatIcon, MatProgressSpinner],
  templateUrl: './image-upload-slot.component.html',
  styleUrl: './image-upload-slot.component.scss',
})
export class ImageUploadSlotComponent {
  readonly label = input.required<string>();
  readonly previewUrl = input<string | null | undefined>();
  readonly alt = input.required<string>();
  readonly emptyIcon = input.required<string>();
  readonly emptyText = input<string>();
  readonly uploading = input(false);
  /** Marks a filled slot and shows an "edit" bar over the image (used by the cover image). */
  readonly changeHint = input(false);

  readonly fileSelected = output<File>();

  protected pick(fileInput: HTMLInputElement): void {
    const file = fileInput.files?.[0];
    if (file) {
      this.fileSelected.emit(file);
    }
  }
}
