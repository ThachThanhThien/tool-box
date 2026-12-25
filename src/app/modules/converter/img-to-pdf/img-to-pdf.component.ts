import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import jsPDF from 'jspdf';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { FileUploaderComponent } from '../../../shared/components/file-uploader/file-uploader.component';
import { DocPreviewComponent } from '../../../shared/components/doc-preview/doc-preview.component';

interface ImageItem {
  id: number;
  file: File;
  url: string;
}

@Component({
  selector: 'app-img-to-pdf',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatSnackBarModule,
    PageHeaderComponent,
    FileUploaderComponent,
    DocPreviewComponent
  ],
  templateUrl: './img-to-pdf.component.html',
  styleUrl: './img-to-pdf.component.scss'
})
export class ImgToPdfComponent {
  images: ImageItem[] = [];
  orientation: 'portrait' | 'landscape' = 'portrait';
  isGenerating = false;

  draggedIndex: number | null = null;
  dragOverIndex: number | null = null;
  dragOverPosition: 'before' | 'after' | null = null;

  private nextId = 1;
  private readonly nameCollator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: 'base'
  });

  constructor(private snackBar: MatSnackBar) {}

  async onFileSelected(event: any): Promise<void> {
    const input = event?.target;
    const files: FileList | undefined = input?.files;
    if (!files || files.length === 0) return;

    const imageFiles = Array.from(files).filter(
      (file) => !file.type || file.type.startsWith('image/')
    );

    if (input && 'value' in input) {
      input.value = '';
    }

    if (imageFiles.length === 0) return;

    try {
      const urls = await Promise.all(
        imageFiles.map((file) => this.readFileAsDataUrl(file))
      );
      const newItems = imageFiles.map((file, i) => ({
        id: this.nextId++,
        file,
        url: urls[i]
      }));
      this.images.push(...newItems);
    } catch (e: any) {
      this.snackBar.open(`Failed to load images: ${e?.message ?? 'Unknown error'}`, '', {
        duration: 3000
      });
    }
  }

  removeImage(index: number): void {
    if (this.isGenerating || index < 0 || index >= this.images.length) return;
    this.images.splice(index, 1);
    this.resetDragState();
  }

  clearAll(): void {
    if (this.isGenerating) return;
    this.images = [];
    this.resetDragState();
  }

  moveImage(fromIndex: number, toIndex: number): void {
    if (this.isGenerating) return;
    if (
      fromIndex < 0 ||
      fromIndex >= this.images.length ||
      toIndex < 0 ||
      toIndex >= this.images.length ||
      fromIndex === toIndex
    ) {
      return;
    }

    const [moved] = this.images.splice(fromIndex, 1);
    this.images.splice(toIndex, 0, moved);
  }

  moveLeft(index: number): void {
    this.moveImage(index, index - 1);
  }

  moveRight(index: number): void {
    this.moveImage(index, index + 1);
  }

  sortByName(direction: 'asc' | 'desc'): void {
    if (this.isGenerating || this.images.length < 2) return;
    const factor = direction === 'asc' ? 1 : -1;
    this.images.sort((a, b) => factor * this.nameCollator.compare(a.file.name, b.file.name));
    this.resetDragState();
  }

  reverseOrder(): void {
    if (this.isGenerating || this.images.length < 2) return;
    this.images.reverse();
    this.resetDragState();
  }

  onDragStart(event: DragEvent, index: number): void {
    if (this.isGenerating) {
      event.preventDefault();
      return;
    }

    this.draggedIndex = index;
    this.dragOverIndex = null;
    this.dragOverPosition = null;

    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', String(index));
    }
  }

  onDragOver(event: DragEvent, index: number): void {
    if (this.draggedIndex === null || this.isGenerating) return;

    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }

    const position = this.getPointerPosition(event, index);
    const insertIndex = this.computeDropTargetIndex(this.draggedIndex, index, position);

    if (insertIndex === this.draggedIndex) {
      this.dragOverIndex = null;
      this.dragOverPosition = null;
      return;
    }

    this.dragOverIndex = index;
    this.dragOverPosition = position;
  }

  onDragLeave(event: DragEvent, index: number): void {
    const currentTarget = event.currentTarget as HTMLElement | null;
    const relatedTarget = event.relatedTarget as Node | null;
    if (currentTarget && relatedTarget && currentTarget.contains(relatedTarget)) {
      return;
    }

    if (this.dragOverIndex === index) {
      this.dragOverIndex = null;
      this.dragOverPosition = null;
    }
  }

  onDrop(event: DragEvent, index: number): void {
    if (this.draggedIndex === null || this.isGenerating) return;

    event.preventDefault();
    const position = this.getPointerPosition(event, index);
    const targetIndex = this.computeDropTargetIndex(this.draggedIndex, index, position);
    this.moveImage(this.draggedIndex, targetIndex);
    this.resetDragState();
  }

  onDragEnd(): void {
    this.resetDragState();
  }

  private getPointerPosition(event: DragEvent, index: number): 'before' | 'after' {
    const currentTarget = event.currentTarget as HTMLElement | null;
    if (currentTarget) {
      const rect = currentTarget.getBoundingClientRect();
      if (rect.width > 0) {
        return event.clientX < rect.left + rect.width / 2 ? 'before' : 'after';
      }
    }

    if (this.dragOverPosition) {
      return this.dragOverPosition;
    }

    return this.draggedIndex !== null && this.draggedIndex < index ? 'after' : 'before';
  }

  private computeDropTargetIndex(
    fromIndex: number,
    overIndex: number,
    position: 'before' | 'after'
  ): number {
    let targetIndex = position === 'before' ? overIndex : overIndex + 1;
    if (fromIndex < targetIndex) {
      targetIndex--;
    }
    return targetIndex;
  }

  private resetDragState(): void {
    this.draggedIndex = null;
    this.dragOverIndex = null;
    this.dragOverPosition = null;
  }

  private readFileAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
      reader.readAsDataURL(file);
    });
  }

  private getPdfImageFormat(url: string): 'PNG' | 'WEBP' | 'JPEG' {
    if (url.startsWith('data:image/png')) return 'PNG';
    if (url.startsWith('data:image/webp')) return 'WEBP';
    return 'JPEG';
  }

  async generatePDF(): Promise<void> {
    if (this.images.length === 0) return;
    this.isGenerating = true;

    try {
      const pdf = new jsPDF({
        orientation: this.orientation,
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      for (let i = 0; i < this.images.length; i++) {
        if (i > 0) {
          pdf.addPage();
        }

        const imgData = this.images[i];
        const image = new Image();
        image.src = imgData.url;

        await new Promise<void>((resolve, reject) => {
          image.onload = () => {
            const margin = 10;
            const maxWidth = pageWidth - (margin * 2);
            const maxHeight = pageHeight - (margin * 2);

            let renderWidth = maxWidth;
            let renderHeight = (image.height * maxWidth) / image.width;

            if (renderHeight > maxHeight) {
              renderHeight = maxHeight;
              renderWidth = (image.width * maxHeight) / image.height;
            }

            const x = (pageWidth - renderWidth) / 2;
            const y = (pageHeight - renderHeight) / 2;

            pdf.addImage(
              image.src,
              this.getPdfImageFormat(imgData.url),
              x,
              y,
              renderWidth,
              renderHeight
            );
            resolve();
          };
          image.onerror = () => reject(new Error(`Failed to load ${imgData.file.name}`));
        });
      }

      pdf.save(`compiled-document-${Date.now()}.pdf`);
      this.snackBar.open('PDF generated and downloaded', '', { duration: 2500 });
    } catch (e: any) {
      this.snackBar.open(`Failed to generate PDF: ${e.message}`, '', { duration: 3000 });
    } finally {
      this.isGenerating = false;
    }
  }
}
