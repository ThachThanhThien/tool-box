import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { copyToClipboard } from '../../../shared/Helper';

export type LineSort = 'none' | 'asc' | 'desc' | 'shortest' | 'longest' | 'reverse' | 'shuffle';

export interface LineOptions {
  trim: boolean;
  removeEmpty: boolean;
  removeDuplicates: boolean;
  ignoreCase: boolean;
  sort: LineSort;
}

export function splitLines(text: string): string[] {
  return text ? text.split(/\r\n|\r|\n/) : [];
}

function shuffle(lines: string[], random: () => number): string[] {
  const result = [...lines];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function sortLines(lines: string[], sort: LineSort, ignoreCase: boolean, random: () => number): string[] {
  const compare = (a: string, b: string) =>
    a.localeCompare(b, undefined, { numeric: true, sensitivity: ignoreCase ? 'base' : 'variant' });

  switch (sort) {
    case 'asc': return [...lines].sort(compare);
    case 'desc': return [...lines].sort((a, b) => compare(b, a));
    case 'shortest': return [...lines].sort((a, b) => a.length - b.length);
    case 'longest': return [...lines].sort((a, b) => b.length - a.length);
    case 'reverse': return [...lines].reverse();
    case 'shuffle': return shuffle(lines, random);
    default: return lines;
  }
}

export function processLines(text: string, options: LineOptions, random: () => number = Math.random): string[] {
  let lines = splitLines(text);

  if (options.trim) {
    lines = lines.map(line => line.trim());
  }
  if (options.removeEmpty) {
    lines = lines.filter(line => line.trim() !== '');
  }
  if (options.removeDuplicates) {
    const seen = new Set<string>();
    lines = lines.filter(line => {
      const key = options.ignoreCase ? line.toLowerCase() : line;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  return sortLines(lines, options.sort, options.ignoreCase, random);
}

@Component({
  selector: 'app-line-tools',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatSnackBarModule,
    PageHeaderComponent
  ],
  templateUrl: './line-tools.component.html'
})
export class LineToolsComponent implements OnInit {
  input = 'banana\napple\n\ncherry\nApple\nbanana\n  date  ';
  output = '';
  inputCount = 0;
  outputCount = 0;

  options: LineOptions = {
    trim: true,
    removeEmpty: true,
    removeDuplicates: true,
    ignoreCase: false,
    sort: 'asc'
  };

  readonly sortOptions: { value: LineSort; label: string }[] = [
    { value: 'none', label: 'Keep original order' },
    { value: 'asc', label: 'A to Z' },
    { value: 'desc', label: 'Z to A' },
    { value: 'shortest', label: 'Shortest first' },
    { value: 'longest', label: 'Longest first' },
    { value: 'reverse', label: 'Reverse order' },
    { value: 'shuffle', label: 'Shuffle' }
  ];

  constructor(private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.process();
  }

  process(): void {
    const lines = processLines(this.input, this.options);
    this.inputCount = splitLines(this.input).length;
    this.outputCount = lines.length;
    this.output = lines.join('\n');
  }

  copy(): void {
    copyToClipboard(this.output);
    this.snackBar.open('Copied', '', { duration: 1800 });
  }
}
