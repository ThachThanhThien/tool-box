import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { UnitConverterComponent } from './unit-converter.component';
import { UNIT_CATEGORIES, Unit, convertUnit, formatUnitValue } from './units';

const unit = (categoryId: string, unitId: string): Unit =>
  UNIT_CATEGORIES.find(c => c.id === categoryId)!.units.find(u => u.id === unitId)!;

const convert = (value: number, categoryId: string, from: string, to: string): string =>
  formatUnitValue(convertUnit(value, unit(categoryId, from), unit(categoryId, to)));

describe('UnitConverterComponent', () => {
  let component: UnitConverterComponent;
  let fixture: ComponentFixture<UnitConverterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UnitConverterComponent, NoopAnimationsModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UnitConverterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('lists every unit except the one being converted from', () => {
    expect(component.results.length).toBe(component.category.units.length - 1);
    expect(component.results.some(r => r.unit.id === 'm')).toBeFalse();
  });

  it('switches to the default unit of a new category', () => {
    component.setCategory(UNIT_CATEGORIES.find(c => c.id === 'data')!);
    expect(component.fromUnitId).toBe('mb');
  });

  it('shows nothing for an empty value', () => {
    component.value = null;
    expect(component.results).toEqual([]);
  });
});

describe('units', () => {
  it('gives every category a valid default and unique unit ids', () => {
    for (const category of UNIT_CATEGORIES) {
      const ids = category.units.map(u => u.id);
      expect(new Set(ids).size).withContext(category.id).toBe(ids.length);
      expect(ids).withContext(category.id).toContain(category.defaultUnit);
    }
  });

  it('converts well-known values exactly', () => {
    expect(convert(1, 'length', 'mi', 'km')).toBe('1.609344');
    expect(convert(1, 'length', 'ft', 'in')).toBe('12');
    expect(convert(1, 'weight', 'lb', 'oz')).toBe('16');
    expect(convert(1, 'area', 'ac', 'ft2')).toBe('43,560');
    expect(convert(1, 'volume', 'gal', 'cup')).toBe('16');
    expect(convert(1, 'time', 'd', 'h')).toBe('24');
    expect(convert(1, 'data', 'gib', 'mib')).toBe('1,024');
    expect(convert(1, 'data', 'gb', 'mb')).toBe('1,000');
    expect(convert(1, 'data', 'b', 'bit')).toBe('8');
    expect(convert(1, 'energy', 'kcal', 'cal')).toBe('1,000');
    expect(convert(1, 'energy', 'kwh', 'kj')).toBe('3,600');
    expect(convert(1, 'pressure', 'atm', 'pa')).toBe('101,325');
    expect(convert(100, 'speed', 'kmh', 'ms')).toBe('27.7777777778');
  });

  it('round-trips without drift', () => {
    const there = convertUnit(123.456, unit('length', 'ft'), unit('length', 'km'));
    const back = convertUnit(there, unit('length', 'km'), unit('length', 'ft'));
    expect(formatUnitValue(back)).toBe('123.456');
  });

  it('hides floating point noise', () => {
    expect(formatUnitValue(0.1 + 0.2)).toBe('0.3');
  });

  it('uses exponents only for extreme values', () => {
    expect(formatUnitValue(0)).toBe('0');
    expect(formatUnitValue(1e-9)).toBe('1.000000e-9');
    expect(formatUnitValue(1e20)).toBe('1.000000e+20');
  });
});
