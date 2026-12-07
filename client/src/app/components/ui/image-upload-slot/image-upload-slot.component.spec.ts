import { TestBed } from '@angular/core/testing';

import { ImageUploadSlotComponent } from './image-upload-slot.component';

describe('ImageUploadSlotComponent', () => {
  async function render(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(ImageUploadSlotComponent);
    const all = {
      label: 'Fő borítókép',
      alt: 'Primary Image',
      emptyIcon: 'cloud_upload',
      ...inputs,
    };
    for (const [name, value] of Object.entries(all)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('shows the empty icon and text, and emits the picked file', async () => {
    const { fixture, el } = await render({ emptyText: 'Fő kép feltöltése' });
    const picked = vi.fn();
    fixture.componentInstance.fileSelected.subscribe(picked);

    expect(el.querySelector('.upload-placeholder')?.textContent).toContain('Fő kép feltöltése');
    const input = el.querySelector<HTMLInputElement>('input[type=file]')!;
    const file = new File(['x'], 'kep.jpg', { type: 'image/jpeg' });
    Object.defineProperty(input, 'files', { value: [file] });
    input.dispatchEvent(new Event('change'));

    expect(picked).toHaveBeenCalledWith(file);
  });

  it('shows the preview, with the edit bar only when asked', async () => {
    const plain = await render({ previewUrl: 'img/a.jpg' });
    expect(plain.el.querySelector('img')?.getAttribute('src')).toBe('img/a.jpg');
    expect(plain.el.querySelector('.change-overlay')).toBeNull();
    expect(plain.el.querySelector('.has-image')).toBeNull();

    TestBed.resetTestingModule();
    const hinted = await render({ previewUrl: 'img/a.jpg', changeHint: true });
    expect(hinted.el.querySelector('.change-overlay')).not.toBeNull();
    expect(hinted.el.querySelector('.has-image')).not.toBeNull();
  });

  it('shows a spinner while uploading', async () => {
    const { el } = await render({ previewUrl: 'img/a.jpg', uploading: true });

    expect(el.querySelector('mat-progress-spinner')).not.toBeNull();
    expect(el.querySelector('img')).toBeNull();
  });
});
