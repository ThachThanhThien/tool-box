import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { copyToClipboard } from '../../../shared/Helper';

export type UuidVersion = 'v4' | 'v7';

const MAX_COUNT = 1000;

function formatUuid(bytes: Uint8Array): string {
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}

function setVersionBits(bytes: Uint8Array, version: number): void {
  bytes[6] = (bytes[6] & 0x0f) | (version << 4);
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
}

// crypto.randomUUID only exists on secure origins, so build it from random bytes
export function uuidV4(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  setVersionBits(bytes, 4);
  return formatUuid(bytes);
}

// RFC 9562: a 48-bit millisecond timestamp first, so ids sort by creation time
export function uuidV7(timestamp = Date.now()): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const view = new DataView(bytes.buffer);
  view.setUint32(0, Math.floor(timestamp / 2 ** 16));
  view.setUint16(4, timestamp % 2 ** 16);
  setVersionBits(bytes, 7);
  return formatUuid(bytes);
}

@Component({
  selector: 'app-uuid-generator',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatSnackBarModule,
    PageHeaderComponent
  ],
  templateUrl: './uuid-generator.component.html'
})
export class UuidGeneratorComponent implements OnInit {
  version: UuidVersion = 'v4';
  count = 5;
  uppercase = false;
  hyphens = true;
  output = '';

  constructor(private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.generate();
  }

  setVersion(version: UuidVersion): void {
    this.version = version;
    this.generate();
  }

  generate(): void {
    const create = this.version === 'v4' ? uuidV4 : uuidV7;
    const count = Math.min(Math.max(Math.floor(Number(this.count)) || 1, 1), MAX_COUNT);

    this.output = Array.from({ length: count }, () => {
      let id = create();
      if (!this.hyphens) id = id.replace(/-/g, '');
      return this.uppercase ? id.toUpperCase() : id;
    }).join('\n');
  }

  copyAll(): void {
    copyToClipboard(this.output);
    this.snackBar.open('Copied', '', { duration: 1800 });
  }
}
