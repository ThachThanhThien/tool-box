import { Component, NgZone, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { FileUploaderComponent } from '../../../shared/components/file-uploader/file-uploader.component';

export type ImageFormat = 'image/jpeg' | 'image/webp' | 'image/png';

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/png': 'png'
};

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function scaledSize(width: number, height: number, targetWidth: number): { width: number; height: number } {
  const clampedWidth = Math.min(Math.max(Math.round(targetWidth) || width, 1), width);
  return {
    width: clampedWidth,
    height: Math.max(Math.round(height * (clampedWidth / width)), 1)
  };
}

export function outputFileName(originalName: string, mimeType: string): string {
  const base = originalName.replace(/\.[^.]+$/, '') || 'image';
  return `${base}-compressed.${EXTENSIONS[mimeType] ?? 'png'}`;
}

@Component({
  selector: 'app-image-compressor',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    PageHeaderComponent,
    FileUploaderComponent
  ],
  templateUrl: './image-compressor.component.html',
  styleUrl: './image-compressor.component.scss'
})
export class ImageCompressorComponent implements OnDestroy {
  readonly formats: { value: ImageFormat; label: string }[] = [
    { value: 'image/jpeg', label: 'JPEG' },
    { value: 'image/webp', label: 'WebP' },
    { value: 'image/png', label: 'PNG' }
  ];
  readonly formatBytes = formatBytes;

  file: File | null = null;
  errorMessage = '';
  isRendering = false;

  format: ImageFormat = 'image/jpeg';
  quality = 75;
  targetWidth = 0;

  originalUrl = '';
  originalWidth = 0;
  originalHeight = 0;

  outputUrl = '';
  outputBlob: Blob | null = null;
  outputWidth = 0;
  outputHeight = 0;

  private image: HTMLImageElement | null = null;
  private renderTimer?: ReturnType<typeof setTimeout>;
  private latestRender = 0;

  constructor(private zone: NgZone) {}

  get savedPercent(): number {
    if (!this.file || !this.outputBlob) return 0;
    return Math.round((1 - this.outputBlob.size / this.file.size) * 100);
  }

  get usesQuality(): boolean {
    return this.format !== 'image/png';
  }

  onFileSelected(event: any): void {
    const file: File | undefined = event.target?.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.errorMessage = 'That file is not an image. Choose a JPEG, PNG, or WebP file.';
      return;
    }

    this.errorMessage = '';
    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      this.reset();
      this.file = file;
      this.image = image;
      this.originalUrl = url;
      this.originalWidth = image.naturalWidth;
      this.originalHeight = image.naturalHeight;
      this.targetWidth = image.naturalWidth;
      this.render();
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      this.errorMessage = 'This image could not be opened. The file may be damaged.';
    };
    image.src = url;
  }

  scheduleRender(): void {
    clearTimeout(this.renderTimer);
    this.renderTimer = setTimeout(() => this.render(), 150);
  }

  private render(): void {
    if (!this.image) return;

    const run = ++this.latestRender;
    const size = scaledSize(this.originalWidth, this.originalHeight, this.targetWidth);
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;

    const context = canvas.getContext('2d');
    if (!context) {
      this.errorMessage = 'Your browser could not process this image.';
      return;
    }

    // JPEG has no transparency, and would otherwise turn clear areas black
    if (this.format === 'image/jpeg') {
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, size.width, size.height);
    }
    context.drawImage(this.image, 0, 0, size.width, size.height);

    this.isRendering = true;
    // toBlob calls back outside Angular's zone, so without this the view would not update
    canvas.toBlob(blob => this.zone.run(() => {
      if (run !== this.latestRender) return;

      this.isRendering = false;
      if (!blob) {
        this.errorMessage = 'This image could not be compressed.';
        return;
      }

      this.releaseOutput();
      this.outputBlob = blob;
      this.outputUrl = URL.createObjectURL(blob);
      this.outputWidth = size.width;
      this.outputHeight = size.height;
    }), this.format, this.quality / 100);
  }

  download(): void {
    if (!this.outputBlob || !this.file) return;

    const link = document.createElement('a');
    link.href = this.outputUrl;
    link.download = outputFileName(this.file.name, this.outputBlob.type);
    link.click();
  }

  reset(): void {
    clearTimeout(this.renderTimer);
    this.latestRender++;
    this.releaseOutput();
    if (this.originalUrl) {
      URL.revokeObjectURL(this.originalUrl);
    }
    this.originalUrl = '';
    this.image = null;
    this.file = null;
    this.errorMessage = '';
    this.isRendering = false;
  }

  private releaseOutput(): void {
    if (this.outputUrl) {
      URL.revokeObjectURL(this.outputUrl);
    }
    this.outputUrl = '';
    this.outputBlob = null;
  }

  ngOnDestroy(): void {
    this.reset();
  }
}
