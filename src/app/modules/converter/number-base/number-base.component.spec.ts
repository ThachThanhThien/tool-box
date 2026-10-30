import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { NumberBaseComponent, formatInBase, parseInBase } from './number-base.component';

describe('NumberBaseComponent', () => {
  let component: NumberBaseComponent;
  let fixture: ComponentFixture<NumberBaseComponent>;

  const field = (label: string) => component.allFields.find(f => f.label === label)!;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NumberBaseComponent, NoopAnimationsModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NumberBaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('starts on 255 in every base', () => {
    expect(field('Decimal').value).toBe('255');
    expect(field('Hexadecimal').value).toBe('FF');
    expect(field('Binary').value).toBe('11111111');
    expect(field('Octal').value).toBe('377');
  });

  it('updates the other fields when one changes', () => {
    field('Binary').value = '1010';
    component.onFieldChange(field('Binary'));
    expect(field('Decimal').value).toBe('10');
    expect(field('Hexadecimal').value).toBe('A');
  });

  it('leaves the other fields alone on invalid input', () => {
    field('Binary').value = '102';
    component.onFieldChange(field('Binary'));
    expect(field('Binary').invalid).toBeTrue();
    expect(field('Decimal').value).toBe('255');
  });

  it('clears every field when one is emptied', () => {
    field('Decimal').value = '';
    component.onFieldChange(field('Decimal'));
    expect(field('Hexadecimal').value).toBe('');
    expect(component.bitLength).toBe(0);
  });

  it('keeps the custom base in range', () => {
    component.customField.base = 99;
    component.onCustomBaseChange();
    expect(component.customField.base).toBe(36);
    expect(component.customField.value).toBe('73');
  });
});

describe('base helpers', () => {
  it('accepts common prefixes, separators, and either case', () => {
    expect(parseInBase('0xFF', 16)).toBe(255n);
    expect(parseInBase('ff', 16)).toBe(255n);
    expect(parseInBase('0b1111_0000', 2)).toBe(240n);
    expect(parseInBase('1 000', 10)).toBe(1000n);
  });

  it('handles negative numbers', () => {
    expect(parseInBase('-10', 2)).toBe(-2n);
    expect(formatInBase(-255n, 16)).toBe('-FF');
  });

  it('rejects digits outside the base', () => {
    expect(parseInBase('2', 2)).toBeNull();
    expect(parseInBase('g', 16)).toBeNull();
    expect(parseInBase('', 10)).toBeNull();
    expect(parseInBase('-', 10)).toBeNull();
  });

  it('stays exact past the safe integer limit', () => {
    const big = parseInBase('123456789012345678901234567890', 10)!;
    expect(formatInBase(big, 10)).toBe('123456789012345678901234567890');
    expect(parseInBase(formatInBase(big, 16), 16)).toBe(big);
  });
});
