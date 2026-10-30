import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { UrlEncoderComponent, decodeUrlText, encodeUrlText, parseUrl } from './url-encoder.component';

describe('UrlEncoderComponent', () => {
  let component: UrlEncoderComponent;
  let fixture: ComponentFixture<UrlEncoderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UrlEncoderComponent, NoopAnimationsModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UrlEncoderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('reports a broken percent sequence instead of throwing', () => {
    component.setMode('decode');
    component.input = '100%';
    component.process();
    expect(component.output).toBe('');
    expect(component.errorMessage).toContain('broken % sequence');
  });

  it('flips the mode when swapping', () => {
    component.input = 'a b';
    component.keepStructure = false;
    component.process();
    component.swap();
    expect(component.mode).toBe('decode');
    expect(component.input).toBe('a%20b');
    expect(component.output).toBe('a b');
  });
});

describe('url helpers', () => {
  it('keeps reserved characters only when asked', () => {
    expect(encodeUrlText('a/b?c=1 2', true)).toBe('a/b?c=1%202');
    expect(encodeUrlText('a/b?c=1 2', false)).toBe('a%2Fb%3Fc%3D1%202');
  });

  it('decodes plus as a space only when asked', () => {
    expect(decodeUrlText('a+b%20c', false)).toBe('a+b c');
    expect(decodeUrlText('a+b%20c', true)).toBe('a b c');
  });

  it('breaks a URL into parts and query params', () => {
    const parsed = parseUrl('https://example.com:8080/a?x=1&y=two#top');
    expect(parsed?.parts).toEqual([
      { label: 'Protocol', value: 'https' },
      { label: 'Host', value: 'example.com' },
      { label: 'Port', value: '8080' },
      { label: 'Path', value: '/a' },
      { label: 'Fragment', value: 'top' }
    ]);
    expect(parsed?.params).toEqual([{ key: 'x', value: '1' }, { key: 'y', value: 'two' }]);
  });

  it('ignores text that is not a URL', () => {
    expect(parseUrl('hello world')).toBeNull();
    expect(parseUrl('mailto:someone')).toBeNull();
  });
});
