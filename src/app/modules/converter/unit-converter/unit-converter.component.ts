import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { copyToClipboard } from '../../../shared/Helper';
import { UNIT_CATEGORIES, Unit, UnitCategory, convertUnit, formatUnitValue, roundForDisplay } from './units';

@Component({
  selector: 'app-unit-converter',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatSnackBarModule,
    PageHeaderComponent
  ],
  templateUrl: './unit-converter.component.html'
})
export class UnitConverterComponent {
  readonly categories = UNIT_CATEGORIES;

  category: UnitCategory = UNIT_CATEGORIES[0];
  fromUnitId = UNIT_CATEGORIES[0].defaultUnit;
  value: number | null = 1;

  constructor(private snackBar: MatSnackBar) {}

  get fromUnit(): Unit {
    return this.category.units.find(unit => unit.id === this.fromUnitId) ?? this.category.units[0];
  }

  get results(): { unit: Unit; raw: number; display: string }[] {
    if (this.value === null || isNaN(this.value)) return [];

    return this.category.units
      .filter(unit => unit.id !== this.fromUnitId)
      .map(unit => {
        const raw = convertUnit(this.value as number, this.fromUnit, unit);
        return { unit, raw, display: formatUnitValue(raw) };
      });
  }

  setCategory(category: UnitCategory): void {
    this.category = category;
    this.fromUnitId = category.defaultUnit;
  }

  copy(raw: number, unit: Unit): void {
    copyToClipboard(String(roundForDisplay(raw)));
    this.snackBar.open(`Copied ${unit.label.toLowerCase()}`, '', { duration: 1800 });
  }
}
