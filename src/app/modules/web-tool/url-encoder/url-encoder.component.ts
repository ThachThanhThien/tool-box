import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { copyToClipboard } from '../../../shared/Helper';

export interface ParsedUrl {
  parts: { label: string; value: string }[];
  params: { key: string; value: string }[];
}

export function encodeUrlText(text: string, keepStructure: boolean): string {
  return keepStructure ? encodeURI(text) : encodeURIComponent(text);
}

export function decodeUrlText(text: string, plusAsSpace: boolean): string {
  return decodeURIComponent(plusAsSpace ? text.replace(/\+/g, ' ') : text);
}

export function parseUrl(text: string): ParsedUrl | null {
  const trimmed = text.trim();
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)) return null;

  try {
    const url = new URL(trimmed);
    const parts = [
      { label: 'Protocol', value: url.protocol.replace(':', '') },
      { label: 'Host', value: url.hostname },
      { label: 'Port', value: url.port },
      { label: 'Path', value: url.pathname },
      { label: 'Fragment', value: url.hash.replace('#', '') }
    ].filter(part => part.value);

    const params: ParsedUrl['params'] = [];
    url.searchParams.forEach((value, key) => params.push({ key, value }));

    return { parts, params };
  } catch {
    return null;
  }
}

@Component({
  selector: 'app-url-encoder',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatSnackBarModule,
    PageHeaderComponent
  ],
  templateUrl: './url-encoder.component.html'
})
export class UrlEncoderComponent {
  mode: 'encode' | 'decode' = 'encode';
  input = 'https://example.com/search?q=clean & simple&page=2#results';
  output = '';
  errorMessage = '';
  keepStructure = true;
  plusAsSpace = false;

  constructor(private snackBar: MatSnackBar) {
    this.process();
  }

  get parsedUrl(): ParsedUrl | null {
    return parseUrl(this.mode === 'encode' ? this.input : this.output);
  }

  setMode(mode: 'encode' | 'decode'): void {
    this.mode = mode;
    this.process();
  }

  process(): void {
    this.errorMessage = '';
    try {
      this.output = this.mode === 'encode'
        ? encodeUrlText(this.input, this.keepStructure)
        : decodeUrlText(this.input, this.plusAsSpace);
    } catch {
      this.output = '';
      this.errorMessage = this.mode === 'decode'
        ? 'This text has a broken % sequence. Each % must be followed by two hex digits, like %20.'
        : 'This text has a broken Unicode character and cannot be encoded.';
    }
  }

  swap(): void {
    this.input = this.output;
    this.mode = this.mode === 'encode' ? 'decode' : 'encode';
    this.process();
  }

  clear(): void {
    this.input = '';
    this.process();
  }

  copy(value: string, label: string): void {
    copyToClipboard(value);
    this.snackBar.open(`Copied ${label}`, '', { duration: 1800 });
  }
}
