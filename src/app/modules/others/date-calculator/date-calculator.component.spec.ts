import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  DateCalculatorComponent,
  addMonths,
  addToDate,
  diffDates,
  formatDateValue,
  formatDuration,
  parseDate
} from './date-calculator.component';

const date = (value: string) => parseDate(value) as Date;

describe('DateCalculatorComponent', () => {
  let component: DateCalculatorComponent;
  let fixture: ComponentFixture<DateCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DateCalculatorComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DateCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('has nothing to show until both dates are set', () => {
    component.endDate = '';
    expect(component.difference).toBeNull();
    expect(component.rows).toEqual([]);
  });

  it('adds and subtracts from the chosen date', () => {
    component.baseDate = '2026-01-31';
    component.amount = 1;
    component.unit = 'months';
    expect(component.resultDate).toBe('Saturday, February 28, 2026');

    component.subtract = true;
    expect(component.resultDate).toBe('Wednesday, December 31, 2025');
  });

  it('shows nothing for an out-of-range amount', () => {
    component.amount = 1e20;
    expect(component.resultDate).toBe('');
  });
});

describe('parseDate', () => {
  it('reads a date input value', () => {
    expect(formatDateValue(date('2026-10-30'))).toBe('2026-10-30');
  });

  it('rejects empty values', () => {
    expect(parseDate('')).toBeNull();
  });
});

describe('addMonths', () => {
  it('stops at the end of a shorter month', () => {
    expect(formatDateValue(addMonths(date('2026-01-31'), 1))).toBe('2026-02-28');
    expect(formatDateValue(addMonths(date('2024-01-31'), 1))).toBe('2024-02-29');
  });

  it('crosses year boundaries in both directions', () => {
    expect(formatDateValue(addMonths(date('2026-11-15'), 3))).toBe('2027-02-15');
    expect(formatDateValue(addMonths(date('2026-01-15'), -2))).toBe('2025-11-15');
  });
});

describe('addToDate', () => {
  it('handles each unit', () => {
    expect(formatDateValue(addToDate(date('2026-01-01'), 10, 'days'))).toBe('2026-01-11');
    expect(formatDateValue(addToDate(date('2026-01-01'), 2, 'weeks'))).toBe('2026-01-15');
    expect(formatDateValue(addToDate(date('2024-02-29'), 1, 'years'))).toBe('2025-02-28');
  });
});

describe('diffDates', () => {
  const duration = (a: string, b: string) => formatDuration(diffDates(date(a), date(b)));

  it('breaks a span into years, months, and days', () => {
    expect(duration('2020-01-15', '2026-03-20')).toBe('6 years, 2 months, 5 days');
  });

  it('never produces a negative part around month ends', () => {
    expect(duration('2026-01-31', '2026-03-01')).toBe('1 month, 1 day');
    expect(duration('2026-01-31', '2026-02-28')).toBe('1 month');
  });

  it('handles identical dates', () => {
    expect(duration('2026-05-05', '2026-05-05')).toBe('0 days');
  });

  it('reports a reversed range rather than negative numbers', () => {
    const diff = diffDates(date('2026-03-01'), date('2026-01-01'));
    expect(diff.isNegative).toBeTrue();
    expect(diff.totalDays).toBe(59);
    expect(diff.months).toBe(2);
  });

  it('counts leap days', () => {
    expect(diffDates(date('2024-02-28'), date('2024-03-01')).totalDays).toBe(2);
    expect(diffDates(date('2023-02-28'), date('2023-03-01')).totalDays).toBe(1);
  });

  it('includes the end date on request', () => {
    expect(diffDates(date('2026-01-01'), date('2026-01-02'), true).totalDays).toBe(2);
    expect(diffDates(date('2026-01-01'), date('2026-01-31'), true).months).toBe(1);
  });

  it('counts Monday to Friday as working days', () => {
    // 2026-01-05 is a Monday
    expect(diffDates(date('2026-01-05'), date('2026-01-12')).weekdays).toBe(5);
    expect(diffDates(date('2026-01-05'), date('2026-01-10')).weekdays).toBe(5);
    expect(diffDates(date('2026-01-10'), date('2026-01-12')).weekdays).toBe(0);
    expect(diffDates(date('2026-01-05'), date('2026-02-02')).weekdays).toBe(20);
  });
});
