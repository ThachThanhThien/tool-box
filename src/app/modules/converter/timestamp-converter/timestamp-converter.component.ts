import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { copyToClipboard } from '../../../shared/Helper';

export interface ParsedTime {
  date: Date;
  detected: string;
}

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31536000],
  ['month', 2592000],
  ['week', 604800],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1]
];

export function parseTimeInput(raw: string): ParsedTime | null {
  const text = raw.trim();
  if (!text) return null;

  let date: Date;
  let detected: string;

  if (/^[-+]?\d+(\.\d+)?$/.test(text)) {
    // The size of the number tells us its unit. 1e11 seconds is the year 5138
    const value = Number(text);
    const magnitude = Math.abs(value);
    if (magnitude < 1e11) {
      date = new Date(value * 1000);
      detected = 'seconds';
    } else if (magnitude < 1e14) {
      date = new Date(value);
      detected = 'milliseconds';
    } else if (magnitude < 1e17) {
      date = new Date(value / 1000);
      detected = 'microseconds';
    } else {
      date = new Date(value / 1e6);
      detected = 'nanoseconds';
    }
  } else {
    date = new Date(text);
    detected = 'date text';
  }

  return isNaN(date.getTime()) ? null : { date, detected };
}

export function relativeTime(date: Date, now: Date = new Date()): string {
  const seconds = Math.round((date.getTime() - now.getTime()) / 1000);
  const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

  for (const [unit, size] of RELATIVE_UNITS) {
    if (Math.abs(seconds) >= size) {
      return formatter.format(Math.trunc(seconds / size), unit);
    }
  }
  return formatter.format(0, 'second');
}

export function toDateTimeLocal(date: Date): string {
  const pad = (value: number, length = 2) => String(value).padStart(length, '0');
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
    + `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

@Component({
  selector: 'app-timestamp-converter',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatSnackBarModule,
    PageHeaderComponent
  ],
  templateUrl: './timestamp-converter.component.html'
})
export class TimestampConverterComponent implements OnInit, OnDestroy {
  input = '';
  pickerValue = '';
  now = new Date();
  parsed: ParsedTime | null = null;

  readonly timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  private clock?: ReturnType<typeof setInterval>;

  constructor(private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.useNow();
    this.clock = setInterval(() => { this.now = new Date(); }, 1000);
  }

  ngOnDestroy(): void {
    clearInterval(this.clock);
  }

  get nowSeconds(): number {
    return Math.floor(this.now.getTime() / 1000);
  }

  get hasError(): boolean {
    return !!this.input.trim() && !this.parsed;
  }

  get rows(): { label: string; value: string }[] {
    if (!this.parsed) return [];

    const { date } = this.parsed;
    return [
      { label: 'Unix seconds', value: String(Math.floor(date.getTime() / 1000)) },
      { label: 'Milliseconds', value: String(date.getTime()) },
      { label: 'ISO 8601', value: date.toISOString() },
      { label: 'UTC', value: date.toUTCString() },
      { label: 'Local time', value: date.toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'long' }) },
      { label: 'Relative', value: relativeTime(date, this.now) }
    ];
  }

  useNow(): void {
    this.input = String(Math.floor(Date.now() / 1000));
    this.onInputChange();
  }

  onInputChange(): void {
    this.parsed = parseTimeInput(this.input);
    if (this.parsed) {
      this.pickerValue = toDateTimeLocal(this.parsed.date);
    }
  }

  onPickerChange(): void {
    const date = new Date(this.pickerValue);
    if (!isNaN(date.getTime())) {
      this.input = String(Math.floor(date.getTime() / 1000));
      this.parsed = { date, detected: 'seconds' };
    }
  }

  copy(value: string, label: string): void {
    copyToClipboard(value);
    this.snackBar.open(`Copied ${label}`, '', { duration: 1800 });
  }
}
