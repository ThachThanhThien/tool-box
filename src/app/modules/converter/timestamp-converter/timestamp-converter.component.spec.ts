import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import {
  TimestampConverterComponent,
  parseTimeInput,
  relativeTime,
  toDateTimeLocal
} from './timestamp-converter.component';

describe('TimestampConverterComponent', () => {
  let component: TimestampConverterComponent;
  let fixture: ComponentFixture<TimestampConverterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimestampConverterComponent, NoopAnimationsModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TimestampConverterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('flags input it cannot read', () => {
    component.input = 'not a date';
    component.onInputChange();
    expect(component.hasError).toBeTrue();
    expect(component.rows).toEqual([]);
  });

  it('does not flag an empty field', () => {
    component.input = '   ';
    component.onInputChange();
    expect(component.hasError).toBeFalse();
  });

  it('keeps the two inputs in sync', () => {
    component.pickerValue = '2026-01-02T03:04:05';
    component.onPickerChange();
    const expected = Math.floor(new Date('2026-01-02T03:04:05').getTime() / 1000);
    expect(component.input).toBe(String(expected));

    component.onInputChange();
    expect(component.pickerValue).toBe('2026-01-02T03:04:05');
  });
});

describe('parseTimeInput', () => {
  const iso = (text: string) => parseTimeInput(text)?.date.toISOString();

  it('works out the unit from the size of the number', () => {
    expect(parseTimeInput('1700000000')?.detected).toBe('seconds');
    expect(parseTimeInput('1700000000000')?.detected).toBe('milliseconds');
    expect(parseTimeInput('1700000000000000')?.detected).toBe('microseconds');
    expect(parseTimeInput('1700000000000000000')?.detected).toBe('nanoseconds');
  });

  it('reads every unit as the same moment', () => {
    const expected = '2023-11-14T22:13:20.000Z';
    expect(iso('1700000000')).toBe(expected);
    expect(iso('1700000000000')).toBe(expected);
    expect(iso('1700000000000000')).toBe(expected);
    expect(iso('1700000000000000000')).toBe(expected);
  });

  it('handles times before 1970', () => {
    expect(iso('-86400')).toBe('1969-12-31T00:00:00.000Z');
  });

  it('reads date text', () => {
    expect(iso('2026-10-30T12:00:00Z')).toBe('2026-10-30T12:00:00.000Z');
    expect(parseTimeInput('2026-10-30T12:00:00Z')?.detected).toBe('date text');
  });

  it('returns null for text that is not a time', () => {
    expect(parseTimeInput('')).toBeNull();
    expect(parseTimeInput('banana')).toBeNull();
  });
});

describe('relativeTime', () => {
  const now = new Date('2026-01-01T00:00:00Z');
  const offset = (seconds: number) => new Date(now.getTime() + seconds * 1000);

  it('describes past and future times', () => {
    expect(relativeTime(offset(-120), now)).toBe('2 minutes ago');
    expect(relativeTime(offset(3 * 3600), now)).toBe('in 3 hours');
  });

  it('calls the current moment now', () => {
    expect(relativeTime(now, now)).toBe('now');
  });
});

describe('toDateTimeLocal', () => {
  it('formats a date for a datetime-local input', () => {
    expect(toDateTimeLocal(new Date(2026, 0, 2, 3, 4, 5))).toBe('2026-01-02T03:04:05');
  });
});
