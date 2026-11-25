import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ToolHistoryService } from '../../../core/services/tool-history.service';
import { ToolItem } from '../../../core/models/menu-item';
import { AppConst } from '../../app-const';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './page-header.component.html',
  styleUrl: './page-header.component.scss'
})
export class PageHeaderComponent {
  private historyService = inject(ToolHistoryService, { optional: true });
  private router = inject(Router, { optional: true });

  private get toolLink(): string {
    return this.router ? this.router.url.split(/[?#]/)[0].replace(/^\//, '') : '';
  }

  get tool(): ToolItem | undefined {
    return AppConst.getToolByLink(this.toolLink);
  }

  get categoryKey(): string {
    return this.tool ? AppConst.getCategoryKey(this.tool.category) : '';
  }

  isFavorite(): boolean {
    return this.historyService ? this.historyService.isFavorite(this.toolLink) : false;
  }

  toggleFavorite(): void {
    if (this.historyService && this.toolLink) {
      this.historyService.toggleFavorite(this.toolLink);
    }
  }

  navigateHome(event: Event): void {
    if (this.router) {
      event.preventDefault();
      this.router.navigate(['/']);
    }
  }
}
