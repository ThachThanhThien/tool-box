import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { ImgToPdfComponent } from './img-to-pdf.component';

function createItem(id: number, name: string) {
  return {
    id,
    file: new File(['img'], name, { type: 'image/png' }),
    url: `data:image/png;base64,${id}`
  };
}

function createDragEvent(clientX: number, rectLeft = 0, rectWidth = 200, relatedTarget: Node | null = null) {
  const el = document.createElement('div');
  spyOn(el, 'getBoundingClientRect').and.returnValue({
    left: rectLeft,
    right: rectLeft + rectWidth,
    top: 0,
    bottom: 100,
    width: rectWidth,
    height: 100,
    x: rectLeft,
    y: 0,
    toJSON: () => ({})
  });

  const dataTransfer = {
    effectAllowed: 'none',
    dropEffect: 'none',
    setData: jasmine.createSpy('setData')
  };

  return {
    event: {
      clientX,
      currentTarget: el,
      relatedTarget,
      dataTransfer,
      preventDefault: jasmine.createSpy('preventDefault')
    } as unknown as DragEvent,
    el,
    dataTransfer
  };
}

describe('ImgToPdfComponent', () => {
  let component: ImgToPdfComponent;
  let fixture: ComponentFixture<ImgToPdfComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImgToPdfComponent, NoopAnimationsModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ImgToPdfComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('reordering with moveLeft / moveRight', () => {
    beforeEach(() => {
      component.images = [
        createItem(1, 'page1.png'),
        createItem(2, 'page2.png'),
        createItem(3, 'page3.png')
      ];
    });

    it('should move an item left and right', () => {
      component.moveLeft(2);
      expect(component.images.map(i => i.file.name)).toEqual([
        'page1.png',
        'page3.png',
        'page2.png'
      ]);

      component.moveRight(0);
      expect(component.images.map(i => i.file.name)).toEqual([
        'page3.png',
        'page1.png',
        'page2.png'
      ]);
    });

    it('should no-op at boundaries', () => {
      component.moveLeft(0);
      expect(component.images.map(i => i.file.name)).toEqual([
        'page1.png',
        'page2.png',
        'page3.png'
      ]);

      component.moveRight(2);
      expect(component.images.map(i => i.file.name)).toEqual([
        'page1.png',
        'page2.png',
        'page3.png'
      ]);
    });
  });

  describe('drag and drop reordering', () => {
    beforeEach(() => {
      component.images = [
        createItem(1, 'a.png'),
        createItem(2, 'b.png'),
        createItem(3, 'c.png'),
        createItem(4, 'd.png')
      ];
    });

    it('should reorder forward when dropping after a later card', () => {
      const start = createDragEvent(50);
      component.onDragStart(start.event, 0);
      expect(component.draggedIndex).toBe(0);
      expect(start.dataTransfer.setData).toHaveBeenCalledWith('text/plain', '0');

      const over = createDragEvent(150, 0, 200);
      component.onDragOver(over.event, 2);
      expect(component.dragOverIndex).toBe(2);
      expect(component.dragOverPosition).toBe('after');
      expect(over.event.preventDefault).toHaveBeenCalled();

      const drop = createDragEvent(150, 0, 200);
      component.onDrop(drop.event, 2);
      expect(component.images.map(i => i.file.name)).toEqual(['b.png', 'c.png', 'a.png', 'd.png']);
      expect(component.draggedIndex).toBeNull();
      expect(component.dragOverIndex).toBeNull();
      expect(component.dragOverPosition).toBeNull();
    });

    it('should reorder backward when dropping before an earlier card', () => {
      component.onDragStart(createDragEvent(50).event, 3);

      const over = createDragEvent(20, 0, 200);
      component.onDragOver(over.event, 1);
      expect(component.dragOverIndex).toBe(1);
      expect(component.dragOverPosition).toBe('before');

      component.onDrop(createDragEvent(20, 0, 200).event, 1);
      expect(component.images.map(i => i.file.name)).toEqual(['a.png', 'd.png', 'b.png', 'c.png']);
    });

    it('should clear drag indicator on no-op drop position', () => {
      component.onDragStart(createDragEvent(50).event, 1);
      component.onDragOver(createDragEvent(20, 0, 200).event, 2);
      expect(component.dragOverIndex).toBeNull();
      expect(component.dragOverPosition).toBeNull();
    });

    it('should keep drag indicator when leaving into a child element and reset on dragEnd', () => {
      component.onDragStart(createDragEvent(50).event, 0);
      const over = createDragEvent(150, 0, 200);
      component.onDragOver(over.event, 2);

      const child = document.createElement('span');
      over.el.appendChild(child);
      component.onDragLeave({
        currentTarget: over.el,
        relatedTarget: child
      } as unknown as DragEvent, 2);
      expect(component.dragOverIndex).toBe(2);

      component.onDragEnd();
      expect(component.draggedIndex).toBeNull();
      expect(component.dragOverIndex).toBeNull();
      expect(component.dragOverPosition).toBeNull();
    });
  });

  describe('sorting and removal', () => {
    beforeEach(() => {
      component.images = [
        createItem(1, 'img10.png'),
        createItem(2, 'img2.png'),
        createItem(3, 'img1.png')
      ];
    });

    it('should sort naturally by filename ascending and descending', () => {
      component.sortByName('asc');
      expect(component.images.map(i => i.file.name)).toEqual([
        'img1.png',
        'img2.png',
        'img10.png'
      ]);

      component.sortByName('desc');
      expect(component.images.map(i => i.file.name)).toEqual([
        'img10.png',
        'img2.png',
        'img1.png'
      ]);
    });

    it('should reverse order', () => {
      component.reverseOrder();
      expect(component.images.map(i => i.file.name)).toEqual([
        'img1.png',
        'img2.png',
        'img10.png'
      ]);
    });

    it('should reset drag state on removeImage and clearAll', () => {
      component.draggedIndex = 0;
      component.dragOverIndex = 1;
      component.dragOverPosition = 'after';

      component.removeImage(1);
      expect(component.images.length).toBe(2);
      expect(component.draggedIndex).toBeNull();
      expect(component.dragOverIndex).toBeNull();
      expect(component.dragOverPosition).toBeNull();

      component.draggedIndex = 0;
      component.clearAll();
      expect(component.images.length).toBe(0);
      expect(component.draggedIndex).toBeNull();
    });
  });
});
