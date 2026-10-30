import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { LineOptions, LineToolsComponent, processLines, splitLines } from './line-tools.component';

const options = (overrides: Partial<LineOptions>): LineOptions => ({
  trim: false,
  removeEmpty: false,
  removeDuplicates: false,
  ignoreCase: false,
  sort: 'none',
  ...overrides
});

describe('LineToolsComponent', () => {
  let component: LineToolsComponent;
  let fixture: ComponentFixture<LineToolsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LineToolsComponent, NoopAnimationsModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LineToolsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('counts lines before and after cleaning', () => {
    component.input = 'a\na\n\nb';
    component.options = options({ removeEmpty: true, removeDuplicates: true });
    component.process();
    expect(component.inputCount).toBe(4);
    expect(component.outputCount).toBe(2);
    expect(component.output).toBe('a\nb');
  });
});

describe('processLines', () => {
  it('treats empty text as no lines', () => {
    expect(splitLines('')).toEqual([]);
  });

  it('splits Windows, Unix, and old Mac line endings', () => {
    expect(splitLines('a\r\nb\nc\rd')).toEqual(['a', 'b', 'c', 'd']);
  });

  it('trims before removing duplicates', () => {
    expect(processLines('a\n a ', options({ trim: true, removeDuplicates: true }))).toEqual(['a']);
  });

  it('treats whitespace-only lines as empty', () => {
    expect(processLines('a\n   \nb', options({ removeEmpty: true }))).toEqual(['a', 'b']);
  });

  it('removes duplicates case-insensitively on request', () => {
    expect(processLines('Apple\napple', options({ removeDuplicates: true }))).toEqual(['Apple', 'apple']);
    expect(processLines('Apple\napple', options({ removeDuplicates: true, ignoreCase: true }))).toEqual(['Apple']);
  });

  it('sorts numbers naturally', () => {
    expect(processLines('item 10\nitem 2', options({ sort: 'asc' }))).toEqual(['item 2', 'item 10']);
    expect(processLines('item 2\nitem 10', options({ sort: 'desc' }))).toEqual(['item 10', 'item 2']);
  });

  it('sorts by length and reverses', () => {
    expect(processLines('ccc\na\nbb', options({ sort: 'shortest' }))).toEqual(['a', 'bb', 'ccc']);
    expect(processLines('ccc\na\nbb', options({ sort: 'longest' }))).toEqual(['ccc', 'bb', 'a']);
    expect(processLines('a\nb\nc', options({ sort: 'reverse' }))).toEqual(['c', 'b', 'a']);
  });

  it('keeps every line when shuffling', () => {
    const shuffled = processLines('a\nb\nc\nd', options({ sort: 'shuffle' }), () => 0.5);
    expect([...shuffled].sort()).toEqual(['a', 'b', 'c', 'd']);
  });
});
