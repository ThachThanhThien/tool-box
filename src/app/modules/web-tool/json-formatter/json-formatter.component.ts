import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { NgxJsonViewerModule } from 'ngx-json-viewer';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { copyToClipboard } from '../../../shared/Helper';

@Component({
  selector: 'app-json-formatter',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatSnackBarModule,
    NgxJsonViewerModule,
    PageHeaderComponent
  ],
  templateUrl: './json-formatter.component.html',
  styleUrl: './json-formatter.component.scss'
})
export class JsonFormatterComponent implements OnInit {
  rawJson = '';
  parsedJsonObj: any = null;
  formattedOutput = '';
  isValidJson = true;
  errorMessage = '';
  indentOption: '2' | '4' | 'tab' | 'min' = '2';
  viewMode: 'tree' | 'raw' = 'tree';

  constructor(private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.loadSample();
  }

  get indentLabel(): string {
    if (this.indentOption === 'min') return 'Minified';
    if (this.indentOption === 'tab') return 'Tab indent';
    return `${this.indentOption} spaces`;
  }

  onJsonInput(): void {
    if (!this.rawJson.trim()) {
      this.parsedJsonObj = null;
      this.formattedOutput = '';
      this.isValidJson = true;
      this.errorMessage = '';
      return;
    }

    try {
      this.parsedJsonObj = JSON.parse(this.rawJson);
      this.isValidJson = true;
      this.errorMessage = '';
      this.formatOutput();
    } catch (e: any) {
      this.isValidJson = false;
      this.errorMessage = e.message;
      this.parsedJsonObj = null;
    }
  }

  setIndent(option: '2' | '4' | 'tab' | 'min'): void {
    this.indentOption = option;
    if (this.viewMode === 'tree') {
      this.viewMode = 'raw';
    }
    if (this.isValidJson && this.parsedJsonObj !== null) {
      this.formatOutput();
    }
  }

  private formatOutput(): void {
    if (!this.parsedJsonObj) {
      this.formattedOutput = '';
      return;
    }

    if (this.indentOption === 'min') {
      this.formattedOutput = JSON.stringify(this.parsedJsonObj);
    } else if (this.indentOption === 'tab') {
      this.formattedOutput = JSON.stringify(this.parsedJsonObj, null, '\t');
    } else {
      const spaces = parseInt(this.indentOption, 10);
      this.formattedOutput = JSON.stringify(this.parsedJsonObj, null, spaces);
    }
  }

  loadSample(): void {
    const sample = {
      orderId: 'ORD-4821',
      status: 'shipped',
      paid: true,
      customer: {
        name: 'Hannah Lind',
        email: 'hannah@northmill.co'
      },
      items: [
        { sku: 'NB-A5', title: 'Dot-grid notebook', qty: 2, unitPrice: 14.5 },
        { sku: 'PN-04', title: 'Fine pigment pen', qty: 3, unitPrice: 4.0 }
      ],
      total: 41.0
    };
    this.rawJson = JSON.stringify(sample, null, 2);
    this.onJsonInput();
  }

  clear(): void {
    this.rawJson = '';
    this.onJsonInput();
  }

  async paste(): Promise<void> {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        this.rawJson = text;
        this.onJsonInput();
        this.snackBar.open('Pasted from clipboard', '', { duration: 2000 });
      }
    } catch {
      this.snackBar.open('Unable to read clipboard', '', { duration: 2000 });
    }
  }

  copy(): void {
    if (!this.formattedOutput) return;
    copyToClipboard(this.formattedOutput);
    this.snackBar.open('Copied formatted JSON', '', { duration: 2000 });
  }
}
