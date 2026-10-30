import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { FileUploaderComponent } from '../../../shared/components/file-uploader/file-uploader.component';
import { copyToClipboard } from '../../../shared/Helper';
import { md5 } from './md5';

interface HashResult {
  name: string;
  value: string;
}

const SHA_ALGORITHMS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];

export function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function computeHashes(bytes: Uint8Array): Promise<HashResult[]> {
  const results: HashResult[] = [{ name: 'MD5', value: md5(bytes) }];

  // crypto.subtle only exists on HTTPS and localhost
  if (crypto.subtle) {
    const shaResults = await Promise.all(SHA_ALGORITHMS.map(async name => ({
      name,
      value: toHex(await crypto.subtle.digest(name, bytes))
    })));
    results.push(...shaResults);
  }

  return results;
}

@Component({
  selector: 'app-hash-generator',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatSnackBarModule,
    PageHeaderComponent,
    FileUploaderComponent
  ],
  templateUrl: './hash-generator.component.html'
})
export class HashGeneratorComponent implements OnInit {
  source: 'text' | 'file' = 'text';
  text = 'Hello, world!';
  uppercase = false;
  isHashing = false;
  errorMessage = '';
  results: HashResult[] = [];

  readonly shaAvailable = !!crypto.subtle;

  // Inputs can change while a slower hash is running; only the latest may show
  private latestRun = 0;

  constructor(private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.hashText();
  }

  setSource(source: 'text' | 'file'): void {
    this.source = source;
    this.latestRun++;
    this.isHashing = false;
    this.errorMessage = '';
    this.results = [];
    if (source === 'text') {
      this.hashText();
    }
  }

  hashText(): void {
    this.run(new TextEncoder().encode(this.text));
  }

  async onFileSelected(event: any): Promise<void> {
    const file: File | undefined = event.target?.files?.[0];
    if (!file) return;

    this.isHashing = true;
    try {
      await this.run(new Uint8Array(await file.arrayBuffer()));
    } catch {
      this.isHashing = false;
      this.errorMessage = 'This file could not be read. It may be too large for the browser to load.';
    }
  }

  private async run(bytes: Uint8Array): Promise<void> {
    const run = ++this.latestRun;
    this.isHashing = true;
    this.errorMessage = '';

    const results = await computeHashes(bytes);
    if (run === this.latestRun) {
      this.results = results;
      this.isHashing = false;
    }
  }

  display(value: string): string {
    return this.uppercase ? value.toUpperCase() : value;
  }

  copy(result: HashResult): void {
    copyToClipboard(this.display(result.value));
    this.snackBar.open(`Copied ${result.name}`, '', { duration: 1800 });
  }
}
