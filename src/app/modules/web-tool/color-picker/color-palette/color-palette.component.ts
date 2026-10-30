import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input, OnChanges,
  Output,
  SimpleChanges,
  ViewChild
} from '@angular/core';
import {randomInRange} from "../../../../shared/Helper";

@Component({
  selector: 'app-color-palette',
  standalone: true,
  imports: [],
  templateUrl: './color-palette.component.html',
  styleUrl: './color-palette.component.scss'
})
export class ColorPaletteComponent implements OnChanges, AfterViewInit {
  @Input() hue = '';
  @Output() color: EventEmitter<string[]> = new EventEmitter(true)
  @ViewChild('canvas') canvas: ElementRef<HTMLCanvasElement> = {} as ElementRef;
  width = 400;
  height = 200;
  private ctx: CanvasRenderingContext2D | any;
  private mousedown = false
  public selectedPosition: { x: number; y: number } = {
    x: randomInRange(1, this.width),
    y: randomInRange(1, this.height),
  };

  ngAfterViewInit() {
    this.draw()
  }

  draw() {
    if (!this.canvas.nativeElement) {
      return;
    }
    if (!this.ctx) {
      this.ctx = this.canvas.nativeElement.getContext('2d');
    }
    const width = this.canvas.nativeElement.width;
    const height = this.canvas.nativeElement.height;
    this.ctx.fillStyle = this.hue || 'rgba(255,255,255,1)';
    this.ctx.fillRect(0, 0, width, height);

    const whiteGrad = this.ctx.createLinearGradient(0, 0, width, 0);
    whiteGrad.addColorStop(0, 'rgba(255,255,255,1)');
    whiteGrad.addColorStop(1, 'rgba(255,255,255,0)');

    this.ctx.fillStyle = whiteGrad;
    this.ctx.fillRect(0, 0, width, height);

    const blackGrad = this.ctx.createLinearGradient(0, 0, 0, height);
    blackGrad.addColorStop(0, 'rgba(0,0,0,0)');
    blackGrad.addColorStop(1, 'rgba(0,0,0,1)');

    this.ctx.fillStyle = blackGrad;
    this.ctx.fillRect(0, 0, width, height);

    if (this.selectedPosition) {
      this.ctx.strokeStyle = 'white';
      this.ctx.fillStyle = 'white';
      this.ctx.beginPath();
      this.ctx.arc(
        this.selectedPosition.x,
        this.selectedPosition.y,
        10,
        0,
        2 * Math.PI
      );
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['hue']) {
      this.draw();
      const pos = this.selectedPosition;
      if (pos && this.ctx) {
        queueMicrotask(() => {
          this.color.emit(this.getColorAtPosition(pos.x, pos.y));
        });
      }
    }
  }

  @HostListener('window:mouseup', ['$event'])
  onMouseUp(evt: MouseEvent) {
    this.mousedown = false;
  }

  onMouseDown(evt: MouseEvent) {
    this.mousedown = true;
    this.selectedPosition = this.toCanvasPosition(evt);
    this.draw();
    this.emitColor(this.selectedPosition.x, this.selectedPosition.y);
  }

  onMouseMove(evt: MouseEvent) {
    if (this.mousedown) {
      this.selectedPosition = this.toCanvasPosition(evt);
      this.draw();
      this.emitColor(this.selectedPosition.x, this.selectedPosition.y);
    }
  }

  // The canvas shrinks to fit small screens, so screen pixels and canvas pixels can differ
  private toCanvasPosition(evt: MouseEvent): { x: number; y: number } {
    const canvas = this.canvas.nativeElement;
    return {
      x: Math.round(evt.offsetX * (canvas.width / canvas.clientWidth)),
      y: Math.round(evt.offsetY * (canvas.height / canvas.clientHeight))
    };
  }

  emitColor(x: number, y: number) {
    const rgbaColor = this.getColorAtPosition(x, y);
    this.color.emit(rgbaColor);
  }

  getColorAtPosition(x: number, y: number) {
    try{
      x = x > this.width ? this.width : (x < 0 ? 0 : x);
      y = y > this.height ? this.height : (y < 0 ? 0 : y);
      const imageData = this.ctx.getImageData(x, y, 1, 1).data;
      return [imageData[0], imageData[1], imageData[2]];
    } catch (e) {
      throw e;
    }
  }
}
