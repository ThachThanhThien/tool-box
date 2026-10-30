import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import {
  MATCH_LIMIT,
  RegexTesterComponent,
  captureGroupNames,
  findMatches,
  splitByMatches
} from './regex-tester.component';

describe('RegexTesterComponent', () => {
  let component: RegexTesterComponent;
  let fixture: ComponentFixture<RegexTesterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegexTesterComponent, NoopAnimationsModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegexTesterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('finds the sample matches and replaces them', () => {
    expect(component.matches.map(m => m.text)).toEqual(['anna.lee@example.com', 'support@toolhub.dev']);
    expect(component.replaced).toContain('anna.lee at example.com');
  });

  it('shows the error for an invalid pattern and keeps the text visible', () => {
    component.pattern = '(unclosed';
    component.run();
    expect(component.errorMessage).toContain('Invalid regular expression');
    expect(component.matches).toEqual([]);
    expect(component.segments).toEqual([{ text: component.testText, isMatch: false }]);
  });

  it('returns to a clean state when the pattern is cleared', () => {
    component.pattern = '';
    component.run();
    expect(component.errorMessage).toBe('');
    expect(component.matches).toEqual([]);
  });

  it('respects toggled flags', () => {
    component.pattern = 'a';
    component.testText = 'a A a';
    component.run();
    expect(component.matches.length).toBe(3);

    component.toggleFlag('i');
    expect(component.matches.length).toBe(2);

    component.toggleFlag('g');
    expect(component.matches.length).toBe(1);
  });
});

describe('findMatches', () => {
  it('returns one match without the global flag', () => {
    expect(findMatches('a', '', 'aaa').length).toBe(1);
  });

  it('does not hang on empty matches', () => {
    expect(findMatches('x*', 'g', 'ab').length).toBe(3);
  });

  it('stops at the match limit', () => {
    expect(findMatches('a', 'g', 'a'.repeat(MATCH_LIMIT + 50)).length).toBe(MATCH_LIMIT);
  });

  it('labels numbered and named groups', () => {
    const [match] = findMatches('(?<year>\\d{4})-(\\d{2})', '', '2026-10');
    expect(match.groups).toEqual([
      { name: 'year', value: '2026' },
      { name: '2', value: '10' }
    ]);
  });

  it('reports an unmatched optional group as empty', () => {
    const [match] = findMatches('a(b)?', '', 'a');
    expect(match.groups).toEqual([{ name: '1', value: '' }]);
  });

  it('labels groups by position even when their values are equal', () => {
    const [match] = findMatches('(?<first>x)(x)(?<third>x)', '', 'xxx');
    expect(match.groups.map(g => g.name)).toEqual(['first', '2', 'third']);
  });
});

describe('captureGroupNames', () => {
  it('skips groups that do not capture', () => {
    expect(captureGroupNames('(?:a)(b)(?=c)(?<!d)(?<=e)')).toEqual([undefined]);
  });

  it('ignores escaped brackets and brackets in character classes', () => {
    expect(captureGroupNames('\\(a\\)[(](b)')).toEqual([undefined]);
  });
});

describe('splitByMatches', () => {
  it('rebuilds the original text', () => {
    const text = 'one two three';
    const segments = splitByMatches(text, findMatches('t\\w+', 'g', text));
    expect(segments.map(s => s.text).join('')).toBe(text);
    expect(segments.filter(s => s.isMatch).map(s => s.text)).toEqual(['two', 'three']);
  });

  it('skips empty matches', () => {
    expect(splitByMatches('ab', findMatches('x*', 'g', 'ab'))).toEqual([{ text: 'ab', isMatch: false }]);
  });

  it('treats markup in the text as plain text', () => {
    const text = '<img src=x onerror=alert(1)>';
    const segments = splitByMatches(text, findMatches('img', 'g', text));
    expect(segments.map(s => s.text).join('')).toBe(text);
  });
});
