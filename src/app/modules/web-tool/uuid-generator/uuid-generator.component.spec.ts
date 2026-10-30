import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { UuidGeneratorComponent, uuidV4, uuidV7 } from './uuid-generator.component';

describe('UuidGeneratorComponent', () => {
  let component: UuidGeneratorComponent;
  let fixture: ComponentFixture<UuidGeneratorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UuidGeneratorComponent, NoopAnimationsModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UuidGeneratorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('generates the requested number of ids', () => {
    component.count = 3;
    component.generate();
    expect(component.output.split('\n').length).toBe(3);
  });

  it('keeps the count within range', () => {
    component.count = 0;
    component.generate();
    expect(component.output.split('\n').length).toBe(1);

    component.count = 5000;
    component.generate();
    expect(component.output.split('\n').length).toBe(1000);
  });

  it('applies the format options', () => {
    component.count = 1;
    component.uppercase = true;
    component.hyphens = false;
    component.generate();
    expect(component.output).toMatch(/^[0-9A-F]{32}$/);
  });
});

describe('uuid helpers', () => {
  it('sets the version and variant bits for v4', () => {
    expect(uuidV4()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it('sets the version and variant bits for v7', () => {
    expect(uuidV7()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it('stores the timestamp in the first 48 bits of a v7 id', () => {
    // Example timestamp from RFC 9562, appendix A.6
    expect(uuidV7(0x017f22e279b0).slice(0, 13)).toBe('017f22e2-79b0');
  });

  it('makes v7 ids sort by time', () => {
    expect(uuidV7(1000) < uuidV7(2000)).toBeTrue();
  });
});
