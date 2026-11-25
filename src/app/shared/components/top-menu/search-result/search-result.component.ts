import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AppConst } from '../../../app-const';
import { ToolItem } from '../../../../core/models/menu-item';
import { ToolHistoryService } from '../../../../core/services/tool-history.service';

@Component({
  selector: 'app-search-result',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './search-result.component.html',
  styleUrl: './search-result.component.scss'
})
export class SearchResultComponent {
  isShow = false;
  searchedText = '';
  selectedIndex = 0;
  searchResults: ToolItem[] = [];

  @ViewChild('searchInput') searchInput?: ElementRef<HTMLInputElement>;
  @ViewChild('resultsList') resultsList?: ElementRef<HTMLDivElement>;

  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
    public historyService: ToolHistoryService
  ) {}

  show(): void {
    this.searchedText = '';
    this.isShow = true;
    this.performSearch('');
    this.cdr.detectChanges();
    setTimeout(() => {
      this.searchInput?.nativeElement.focus();
    }, 40);
  }

  close(): void {
    this.isShow = false;
  }

  performSearch(query: string): void {
    const trimmed = query.trim();
    if (!trimmed) {
      const all = AppConst.getAllTools();
      const recentLinks = this.historyService.recents();
      const favLinks = this.historyService.favorites();
      const prioritized: ToolItem[] = [];
      const seen = new Set<string>();

      for (const link of [...recentLinks, ...favLinks]) {
        if (!seen.has(link)) {
          const found = all.find(t => t.routerLink === link);
          if (found) {
            prioritized.push(found);
            seen.add(link);
          }
        }
      }
      for (const tool of all) {
        if (!seen.has(tool.routerLink)) {
          prioritized.push(tool);
        }
      }
      this.searchResults = prioritized;
    } else {
      this.searchResults = AppConst.searchTools(trimmed);
    }
    this.selectedIndex = 0;
  }

  getCategoryKey(categoryName: string): string {
    return AppConst.getCategoryKey(categoryName);
  }

  isRecent(link: string): boolean {
    return this.historyService.recents().includes(link);
  }

  selectTool(tool: ToolItem): void {
    this.historyService.recordUsage(tool.routerLink);
    this.close();
    this.router.navigate([tool.routerLink]);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyDown(e: KeyboardEvent): void {
    if (!this.isShow) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      this.close();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (this.searchResults.length > 0) {
        this.selectedIndex = (this.selectedIndex + 1) % this.searchResults.length;
        this.scrollSelectedIntoView();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (this.searchResults.length > 0) {
        this.selectedIndex = (this.selectedIndex - 1 + this.searchResults.length) % this.searchResults.length;
        this.scrollSelectedIntoView();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (this.searchResults[this.selectedIndex]) {
        this.selectTool(this.searchResults[this.selectedIndex]);
      }
    }
  }

  private scrollSelectedIntoView(): void {
    setTimeout(() => {
      const activeEl = this.resultsList?.nativeElement.querySelector('.search-result-item.selected');
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }, 0);
  }
}
