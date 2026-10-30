import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { copyToClipboard } from '../../../shared/Helper';

interface BaseField {
  label: string;
  base: number;
  value: string;
  invalid: boolean;
}

const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz';
const PREFIXES: Record<number, string> = { 2: '0b', 8: '0o', 16: '0x' };

// BigInt keeps numbers exact at any length, where a plain number loses accuracy past 2^53
export function parseInBase(text: string, base: number): bigint | null {
  let digits = text.trim().replace(/[\s_]/g, '').toLowerCase();
  const negative = digits.startsWith('-');
  if (negative) digits = digits.slice(1);

  const prefix = PREFIXES[base];
  if (prefix && digits.startsWith(prefix)) digits = digits.slice(prefix.length);
  if (!digits) return null;

  let value = 0n;
  for (const char of digits) {
    const digit = DIGITS.indexOf(char);
    if (digit < 0 || digit >= base) return null;
    value = value * BigInt(base) + BigInt(digit);
  }
  return negative ? -value : value;
}

export function formatInBase(value: bigint, base: number): string {
  const text = value.toString(base);
  return base > 10 ? text.toUpperCase() : text;
}

@Component({
  selector: 'app-number-base',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatSnackBarModule,
    PageHeaderComponent
  ],
  templateUrl: './number-base.component.html'
})
export class NumberBaseComponent implements OnInit {
  fields: BaseField[] = [
    { label: 'Decimal', base: 10, value: '', invalid: false },
    { label: 'Hexadecimal', base: 16, value: '', invalid: false },
    { label: 'Binary', base: 2, value: '', invalid: false },
    { label: 'Octal', base: 8, value: '', invalid: false }
  ];

  customField: BaseField = { label: 'Custom', base: 36, value: '', invalid: false };

  private current: bigint | null = 255n;

  constructor(private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.updateFields();
  }

  get allFields(): BaseField[] {
    return [...this.fields, this.customField];
  }

  get bitLength(): number {
    if (this.current === null) return 0;
    return (this.current < 0n ? -this.current : this.current).toString(2).length;
  }

  onFieldChange(source: BaseField): void {
    if (!source.value.trim()) {
      this.current = null;
      source.invalid = false;
      this.updateFields(source);
      return;
    }

    const parsed = parseInBase(source.value, source.base);
    source.invalid = parsed === null;
    if (parsed !== null) {
      this.current = parsed;
      this.updateFields(source);
    }
  }

  onCustomBaseChange(): void {
    this.customField.base = Math.min(Math.max(Math.floor(Number(this.customField.base)) || 2, 2), 36);
    this.customField.invalid = false;
    this.updateFields();
  }

  private updateFields(except?: BaseField): void {
    for (const field of this.allFields) {
      if (field !== except) {
        field.invalid = false;
        field.value = this.current === null ? '' : formatInBase(this.current, field.base);
      }
    }
  }

  copy(field: BaseField): void {
    copyToClipboard(field.value);
    this.snackBar.open(`Copied ${field.label.toLowerCase()} value`, '', { duration: 1800 });
  }
}
