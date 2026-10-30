import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  ImageCompressorComponent,
  formatBytes,
  outputFileName,
  scaledSize
} from './image-compressor.component';

describe('ImageCompressorComponent', () => {
  let component: ImageCompressorComponent;
  let fixture: ComponentFixture<ImageCompressorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImageCompressorComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ImageCompressorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('rejects files that are not images', () => {
    const file = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    component.onFileSelected({ target: { files: [file] } });
    expect(component.file).toBeNull();
    expect(component.errorMessage).toContain('not an image');
  });

  // Reads the page rather than the component: the result has to reach the screen by itself
  it('shows the compressed result once a real image is chosen', (done) => {
    fixture.autoDetectChanges(true);

    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 200;
    canvas.getContext('2d')!.fillRect(0, 0, 400, 200);

    canvas.toBlob(blob => {
      const file = new File([blob!], 'photo.png', { type: 'image/png' });
      component.onFileSelected({ target: { files: [file] } });

      const check = setInterval(() => {
        const compressedCaption = fixture.nativeElement.querySelectorAll('figcaption')[1];
        if (!compressedCaption?.textContent.includes('400 × 200')) return;

        clearInterval(check);
        expect(component.outputBlob?.type).toBe('image/jpeg');
        expect(fixture.nativeElement.querySelector('button.btn-primary').disabled).toBeFalse();
        done();
      }, 10);
    }, 'image/png');
  });
});

describe('image helpers', () => {
  it('formats file sizes', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2.0 KB');
    expect(formatBytes(1536 * 1024)).toBe('1.50 MB');
  });

  it('keeps the aspect ratio when resizing', () => {
    expect(scaledSize(1000, 500, 200)).toEqual({ width: 200, height: 100 });
  });

  it('never upscales', () => {
    expect(scaledSize(100, 50, 400)).toEqual({ width: 100, height: 50 });
  });

  it('falls back to the original size for an empty width', () => {
    expect(scaledSize(100, 50, 0)).toEqual({ width: 100, height: 50 });
  });

  it('names the file after the actual output type', () => {
    expect(outputFileName('holiday.photo.png', 'image/webp')).toBe('holiday.photo-compressed.webp');
    expect(outputFileName('scan', 'image/jpeg')).toBe('scan-compressed.jpg');
  });
});
