import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { HashGeneratorComponent, computeHashes } from './hash-generator.component';
import { md5 } from './md5';

const bytes = (text: string) => new TextEncoder().encode(text);

describe('HashGeneratorComponent', () => {
  let component: HashGeneratorComponent;
  let fixture: ComponentFixture<HashGeneratorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HashGeneratorComponent, NoopAnimationsModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HashGeneratorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows hashes in uppercase on request', () => {
    component.uppercase = true;
    expect(component.display('abc123')).toBe('ABC123');
  });
});

describe('md5', () => {
  // Test vectors from RFC 1321
  it('matches the RFC 1321 test suite', () => {
    expect(md5(bytes(''))).toBe('d41d8cd98f00b204e9800998ecf8427e');
    expect(md5(bytes('a'))).toBe('0cc175b9c0f1b6a831c399e269772661');
    expect(md5(bytes('abc'))).toBe('900150983cd24fb0d6963f7d28e17f72');
    expect(md5(bytes('message digest'))).toBe('f96b697d7cb7938d525a2f31aaf161d0');
    expect(md5(bytes('12345678901234567890123456789012345678901234567890123456789012345678901234567890')))
      .toBe('57edf4a22be3c955ac49da2e2107b67a');
  });

  it('handles lengths around the 64-byte block boundary', () => {
    expect(md5(bytes('a'.repeat(55)))).toBe('ef1772b6dff9a122358552954ad0df65');
    expect(md5(bytes('a'.repeat(56)))).toBe('3b0c8ac703f828b04c6c197006d17218');
    expect(md5(bytes('a'.repeat(64)))).toBe('014842d480b571495a4a0363793f7367');
  });

  it('hashes multi-byte text as UTF-8', () => {
    expect(md5(bytes('héllo'))).toBe('be50e8478cf24ff3595bc7307fb91b50');
    expect(md5(bytes('Hello 🌍'))).toBe('a010ced392ec154a961d9b86f95f3c57');
  });
});

describe('computeHashes', () => {
  it('returns MD5 and every SHA digest', async () => {
    const results = await computeHashes(bytes('abc'));
    const byName = Object.fromEntries(results.map(r => [r.name, r.value]));

    expect(Object.keys(byName)).toEqual(['MD5', 'SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']);
    expect(byName['SHA-1']).toBe('a9993e364706816aba3e25717850c26c9cd0d89d');
    expect(byName['SHA-256']).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
});
