import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

export type DateUnit = 'days' | 'weeks' | 'months' | 'years';

export interface DateDifference {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  weekdays: number;
  isNegative: boolean;
}

const DAY_MS = 86400000;

// Dates are kept in UTC so daylight saving changes can't add or lose a day
export function parseDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return isNaN(date.getTime()) ? null : date;
}

export function formatDateValue(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function todayValue(): string {
  const now = new Date();
  return formatDateValue(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}

// Jan 31 plus one month lands on the last day of February, not in March
export function addMonths(date: Date, months: number): Date {
  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(date.getUTCDate(), lastDay));
  return target;
}

export function addToDate(date: Date, amount: number, unit: DateUnit): Date {
  switch (unit) {
    case 'days': return new Date(date.getTime() + amount * DAY_MS);
    case 'weeks': return new Date(date.getTime() + amount * 7 * DAY_MS);
    case 'months': return addMonths(date, amount);
    case 'years': return addMonths(date, amount * 12);
  }
}

function countWeekdays(start: Date, totalDays: number): number {
  let count = Math.floor(totalDays / 7) * 5;
  for (let i = 0; i < totalDays % 7; i++) {
    const day = (start.getUTCDay() + i) % 7;
    if (day !== 0 && day !== 6) count++;
  }
  return count;
}

export function diffDates(first: Date, second: Date, includeEnd = false): DateDifference {
  const isNegative = second < first;
  const start = isNegative ? second : first;
  const end = isNegative ? first : second;

  const inclusiveEnd = includeEnd ? new Date(end.getTime() + DAY_MS) : end;
  const totalDays = Math.round((inclusiveEnd.getTime() - start.getTime()) / DAY_MS);

  let wholeMonths = (inclusiveEnd.getUTCFullYear() - start.getUTCFullYear()) * 12
    + inclusiveEnd.getUTCMonth() - start.getUTCMonth();
  if (addMonths(start, wholeMonths) > inclusiveEnd) {
    wholeMonths--;
  }

  return {
    years: Math.floor(wholeMonths / 12),
    months: wholeMonths % 12,
    days: Math.round((inclusiveEnd.getTime() - addMonths(start, wholeMonths).getTime()) / DAY_MS),
    totalDays,
    weekdays: countWeekdays(start, totalDays),
    isNegative
  };
}

export function formatDuration(diff: Pick<DateDifference, 'years' | 'months' | 'days'>): string {
  const parts = [
    [diff.years, 'year'],
    [diff.months, 'month'],
    [diff.days, 'day']
  ]
    .filter(([value]) => value)
    .map(([value, name]) => `${value} ${name}${value === 1 ? '' : 's'}`);

  return parts.length > 0 ? parts.join(', ') : '0 days';
}

@Component({
  selector: 'app-date-calculator',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    PageHeaderComponent
  ],
  templateUrl: './date-calculator.component.html'
})
export class DateCalculatorComponent {
  readonly units: DateUnit[] = ['days', 'weeks', 'months', 'years'];
  readonly today = todayValue();

  mode: 'between' | 'add' = 'between';

  startDate = formatDateValue(addMonths(parseDate(this.today) as Date, -3));
  endDate = this.today;
  includeEnd = false;

  baseDate = this.today;
  amount = 30;
  unit: DateUnit = 'days';
  subtract = false;

  get difference(): DateDifference | null {
    const start = parseDate(this.startDate);
    const end = parseDate(this.endDate);
    return start && end ? diffDates(start, end, this.includeEnd) : null;
  }

  get duration(): string {
    return this.difference ? formatDuration(this.difference) : '';
  }

  get rows(): { label: string; value: string }[] {
    const diff = this.difference;
    if (!diff) return [];

    const number = (value: number) => value.toLocaleString('en-US');
    return [
      { label: 'Total days', value: number(diff.totalDays) },
      { label: 'Weeks', value: `${number(Math.floor(diff.totalDays / 7))} weeks, ${diff.totalDays % 7} days` },
      { label: 'Working days', value: `${number(diff.weekdays)} (Monday to Friday)` },
      { label: 'Hours', value: number(diff.totalDays * 24) }
    ];
  }

  get resultDate(): string {
    const base = parseDate(this.baseDate);
    const amount = Number(this.amount);
    if (!base || !Number.isFinite(amount)) return '';

    const result = addToDate(base, this.subtract ? -amount : amount, this.unit);
    if (isNaN(result.getTime())) return '';

    return result.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC'
    });
  }
}
