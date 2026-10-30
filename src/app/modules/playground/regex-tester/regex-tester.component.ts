import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { copyToClipboard } from '../../../shared/Helper';

export interface RegexMatch {
  index: number;
  text: string;
  groups: { name: string; value: string }[];
}

export interface TextSegment {
  text: string;
  isMatch: boolean;
}

export const MATCH_LIMIT = 1000;

// A match only lists its groups by position, so the names come from the pattern
export function captureGroupNames(pattern: string): (string | undefined)[] {
  const names: (string | undefined)[] = [];
  let inCharacterClass = false;

  for (let i = 0; i < pattern.length; i++) {
    const char = pattern[i];

    if (char === '\\') {
      i++;
    } else if (char === '[') {
      inCharacterClass = true;
    } else if (char === ']') {
      inCharacterClass = false;
    } else if (char === '(' && !inCharacterClass) {
      const named = /^\?<([^=!][^>]*)>/.exec(pattern.slice(i + 1));
      if (named) {
        names.push(named[1]);
      } else if (pattern[i + 1] !== '?') {
        names.push(undefined);
      }
    }
  }
  return names;
}

export function findMatches(pattern: string, flags: string, text: string): RegexMatch[] {
  const isGlobal = flags.includes('g');
  const regex = new RegExp(pattern, flags);
  const groupNames = captureGroupNames(pattern);
  const matches: RegexMatch[] = [];

  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    matches.push({
      index: match.index,
      text: match[0],
      groups: match.slice(1).map((value, i) => ({
        name: groupNames[i] ?? String(i + 1),
        value: value ?? ''
      }))
    });

    if (!isGlobal || matches.length >= MATCH_LIMIT) break;
    // An empty match leaves lastIndex in place, which would loop forever
    if (match[0] === '') regex.lastIndex++;
  }
  return matches;
}

export function splitByMatches(text: string, matches: RegexMatch[]): TextSegment[] {
  const segments: TextSegment[] = [];
  let position = 0;

  for (const match of matches) {
    if (!match.text) continue;
    if (match.index > position) {
      segments.push({ text: text.slice(position, match.index), isMatch: false });
    }
    segments.push({ text: match.text, isMatch: true });
    position = match.index + match.text.length;
  }

  if (position < text.length) {
    segments.push({ text: text.slice(position), isMatch: false });
  }
  return segments;
}

@Component({
  selector: 'app-regex-tester',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatSnackBarModule,
    PageHeaderComponent
  ],
  templateUrl: './regex-tester.component.html',
  styleUrl: './regex-tester.component.scss'
})
export class RegexTesterComponent implements OnInit {
  readonly flagOptions = [
    { value: 'g', label: 'Global', hint: 'Find every match, not only the first' },
    { value: 'i', label: 'Ignore case', hint: 'Treat A and a as the same' },
    { value: 'm', label: 'Multiline', hint: '^ and $ match at each line' },
    { value: 's', label: 'Dot all', hint: '. also matches line breaks' },
    { value: 'u', label: 'Unicode', hint: 'Full Unicode matching' }
  ];
  readonly matchLimit = MATCH_LIMIT;

  pattern = '(?<user>[\\w.]+)@(?<domain>[\\w.]+\\.\\w+)';
  flags = new Set(['g', 'i']);
  testText = 'Write to anna.lee@example.com or support@toolhub.dev.\nNot an address: hello@world';
  replacement = '$<user> at $<domain>';

  matches: RegexMatch[] = [];
  segments: TextSegment[] = [];
  replaced = '';
  errorMessage = '';

  constructor(private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.run();
  }

  get flagString(): string {
    return [...this.flags].join('');
  }

  toggleFlag(flag: string): void {
    if (this.flags.has(flag)) {
      this.flags.delete(flag);
    } else {
      this.flags.add(flag);
    }
    this.run();
  }

  run(): void {
    this.errorMessage = '';
    this.matches = [];
    this.segments = [{ text: this.testText, isMatch: false }];
    this.replaced = '';

    if (!this.pattern) return;

    try {
      this.matches = findMatches(this.pattern, this.flagString, this.testText);
      this.segments = splitByMatches(this.testText, this.matches);
      this.replaced = this.testText.replace(new RegExp(this.pattern, this.flagString), this.replacement);
    } catch (error) {
      this.errorMessage = (error as Error).message;
    }
  }

  copyReplaced(): void {
    copyToClipboard(this.replaced);
    this.snackBar.open('Copied', '', { duration: 1800 });
  }
}
