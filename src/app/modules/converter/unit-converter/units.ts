export interface Unit {
  id: string;
  label: string;
  // How many of the category's base unit one of this unit is worth
  factor: number;
}

export interface UnitCategory {
  id: string;
  label: string;
  defaultUnit: string;
  units: Unit[];
}

const METER_PER_INCH = 0.0254;
const LITER_PER_US_GALLON = 3.785411784;
const SECONDS_PER_DAY = 86400;

export const UNIT_CATEGORIES: UnitCategory[] = [
  {
    id: 'length',
    label: 'Length',
    defaultUnit: 'm',
    units: [
      { id: 'mm', label: 'Millimeters', factor: 0.001 },
      { id: 'cm', label: 'Centimeters', factor: 0.01 },
      { id: 'm', label: 'Meters', factor: 1 },
      { id: 'km', label: 'Kilometers', factor: 1000 },
      { id: 'in', label: 'Inches', factor: METER_PER_INCH },
      { id: 'ft', label: 'Feet', factor: METER_PER_INCH * 12 },
      { id: 'yd', label: 'Yards', factor: METER_PER_INCH * 36 },
      { id: 'mi', label: 'Miles', factor: METER_PER_INCH * 63360 },
      { id: 'nmi', label: 'Nautical miles', factor: 1852 }
    ]
  },
  {
    id: 'weight',
    label: 'Weight',
    defaultUnit: 'kg',
    units: [
      { id: 'mg', label: 'Milligrams', factor: 0.000001 },
      { id: 'g', label: 'Grams', factor: 0.001 },
      { id: 'kg', label: 'Kilograms', factor: 1 },
      { id: 't', label: 'Metric tons', factor: 1000 },
      { id: 'oz', label: 'Ounces', factor: 0.45359237 / 16 },
      { id: 'lb', label: 'Pounds', factor: 0.45359237 },
      { id: 'st', label: 'Stone', factor: 0.45359237 * 14 }
    ]
  },
  {
    id: 'area',
    label: 'Area',
    defaultUnit: 'm2',
    units: [
      { id: 'cm2', label: 'Square centimeters', factor: 0.0001 },
      { id: 'm2', label: 'Square meters', factor: 1 },
      { id: 'ha', label: 'Hectares', factor: 10000 },
      { id: 'km2', label: 'Square kilometers', factor: 1000000 },
      { id: 'in2', label: 'Square inches', factor: METER_PER_INCH ** 2 },
      { id: 'ft2', label: 'Square feet', factor: (METER_PER_INCH * 12) ** 2 },
      { id: 'yd2', label: 'Square yards', factor: (METER_PER_INCH * 36) ** 2 },
      { id: 'ac', label: 'Acres', factor: 4046.8564224 },
      { id: 'mi2', label: 'Square miles', factor: (METER_PER_INCH * 63360) ** 2 }
    ]
  },
  {
    id: 'volume',
    label: 'Volume',
    defaultUnit: 'l',
    units: [
      { id: 'ml', label: 'Milliliters', factor: 0.001 },
      { id: 'l', label: 'Liters', factor: 1 },
      { id: 'm3', label: 'Cubic meters', factor: 1000 },
      { id: 'tsp', label: 'Teaspoons (US)', factor: LITER_PER_US_GALLON / 768 },
      { id: 'tbsp', label: 'Tablespoons (US)', factor: LITER_PER_US_GALLON / 256 },
      { id: 'floz', label: 'Fluid ounces (US)', factor: LITER_PER_US_GALLON / 128 },
      { id: 'cup', label: 'Cups (US)', factor: LITER_PER_US_GALLON / 16 },
      { id: 'pt', label: 'Pints (US)', factor: LITER_PER_US_GALLON / 8 },
      { id: 'gal', label: 'Gallons (US)', factor: LITER_PER_US_GALLON },
      { id: 'galuk', label: 'Gallons (UK)', factor: 4.54609 }
    ]
  },
  {
    id: 'speed',
    label: 'Speed',
    defaultUnit: 'kmh',
    units: [
      { id: 'ms', label: 'Meters per second', factor: 1 },
      { id: 'kmh', label: 'Kilometers per hour', factor: 1000 / 3600 },
      { id: 'mph', label: 'Miles per hour', factor: (METER_PER_INCH * 63360) / 3600 },
      { id: 'kn', label: 'Knots', factor: 1852 / 3600 },
      { id: 'fts', label: 'Feet per second', factor: METER_PER_INCH * 12 }
    ]
  },
  {
    id: 'time',
    label: 'Time',
    defaultUnit: 'h',
    units: [
      { id: 'msec', label: 'Milliseconds', factor: 0.001 },
      { id: 's', label: 'Seconds', factor: 1 },
      { id: 'min', label: 'Minutes', factor: 60 },
      { id: 'h', label: 'Hours', factor: 3600 },
      { id: 'd', label: 'Days', factor: SECONDS_PER_DAY },
      { id: 'wk', label: 'Weeks', factor: SECONDS_PER_DAY * 7 },
      { id: 'yr', label: 'Years (365.25 days)', factor: SECONDS_PER_DAY * 365.25 }
    ]
  },
  {
    id: 'data',
    label: 'Data',
    defaultUnit: 'mb',
    units: [
      { id: 'bit', label: 'Bits', factor: 0.125 },
      { id: 'b', label: 'Bytes', factor: 1 },
      { id: 'kb', label: 'Kilobytes (1000)', factor: 1e3 },
      { id: 'mb', label: 'Megabytes (1000²)', factor: 1e6 },
      { id: 'gb', label: 'Gigabytes (1000³)', factor: 1e9 },
      { id: 'tb', label: 'Terabytes (1000⁴)', factor: 1e12 },
      { id: 'kib', label: 'Kibibytes (1024)', factor: 1024 },
      { id: 'mib', label: 'Mebibytes (1024²)', factor: 1024 ** 2 },
      { id: 'gib', label: 'Gibibytes (1024³)', factor: 1024 ** 3 },
      { id: 'tib', label: 'Tebibytes (1024⁴)', factor: 1024 ** 4 }
    ]
  },
  {
    id: 'energy',
    label: 'Energy',
    defaultUnit: 'kj',
    units: [
      { id: 'j', label: 'Joules', factor: 1 },
      { id: 'kj', label: 'Kilojoules', factor: 1000 },
      { id: 'cal', label: 'Calories', factor: 4.184 },
      { id: 'kcal', label: 'Kilocalories', factor: 4184 },
      { id: 'wh', label: 'Watt-hours', factor: 3600 },
      { id: 'kwh', label: 'Kilowatt-hours', factor: 3600000 },
      { id: 'btu', label: 'BTU', factor: 1055.05585262 }
    ]
  },
  {
    id: 'pressure',
    label: 'Pressure',
    defaultUnit: 'bar',
    units: [
      { id: 'pa', label: 'Pascals', factor: 1 },
      { id: 'kpa', label: 'Kilopascals', factor: 1000 },
      { id: 'bar', label: 'Bar', factor: 100000 },
      { id: 'psi', label: 'PSI', factor: 6894.757293168 },
      { id: 'atm', label: 'Atmospheres', factor: 101325 },
      { id: 'mmhg', label: 'mmHg', factor: 133.322387415 }
    ]
  }
];

export function convertUnit(value: number, from: Unit, to: Unit): number {
  return value * from.factor / to.factor;
}

// Removes floating point noise, so 1 km shows as 1000 m rather than 1000.0000000000001
export function roundForDisplay(value: number): number {
  return parseFloat(value.toPrecision(12));
}

export function formatUnitValue(value: number): string {
  const rounded = roundForDisplay(value);
  const magnitude = Math.abs(rounded);

  if (magnitude !== 0 && (magnitude < 1e-6 || magnitude >= 1e15)) {
    return rounded.toExponential(6);
  }
  return new Intl.NumberFormat('en-US', { maximumSignificantDigits: 12 }).format(rounded);
}
