import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AppConst } from '../../shared/app-const';
import { MenuGroup, ToolItem } from '../../core/models/menu-item';
import { ToolHistoryService } from '../../core/services/tool-history.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  public historyService = inject(ToolHistoryService);

  readonly menuGroups: MenuGroup[] = AppConst.appMenu;
  readonly allTools: ToolItem[] = AppConst.getAllTools();

  searchQuery = '';
  activeCategory: string = 'all';

  get favoriteTools(): ToolItem[] {
    const favLinks = this.historyService.favorites();
    return favLinks
      .map(link => this.allTools.find(t => t.routerLink === link))
      .filter((t): t is ToolItem => !!t);
  }

  get recentTools(): ToolItem[] {
    const recentLinks = this.historyService.recents();
    return recentLinks
      .map(link => this.allTools.find(t => t.routerLink === link))
      .filter((t): t is ToolItem => !!t)
      .slice(0, 6);
  }

  get isFiltering(): boolean {
    return this.searchQuery.trim().length > 0;
  }

  get filteredSearchResults(): ToolItem[] {
    const matches = AppConst.searchTools(this.searchQuery);
    if (this.activeCategory === 'all') {
      return matches;
    }
    if (this.activeCategory === 'pinned') {
      const favLinks = this.historyService.favorites();
      return matches.filter(t => favLinks.includes(t.routerLink));
    }
    return matches.filter(t => AppConst.getCategoryKey(t.category) === this.activeCategory);
  }

  get visibleGroups(): MenuGroup[] {
    if (this.activeCategory === 'all') {
      return this.menuGroups;
    }
    return this.menuGroups.filter(g => g.categoryKey === this.activeCategory);
  }

  get activeCategoryLabel(): string {
    if (this.activeCategory === 'pinned') return 'Pinned';
    const found = this.menuGroups.find(g => g.categoryKey === this.activeCategory);
    return found ? found.name : 'All tools';
  }

  selectCategory(key: string): void {
    this.activeCategory = key;
  }

  clearSearch(): void {
    this.searchQuery = '';
  }

  getCategoryKey(categoryName: string): string {
    return AppConst.getCategoryKey(categoryName);
  }

  isFavorite(link: string): boolean {
    return this.historyService.isFavorite(link);
  }

  toggleFavorite(link: string): void {
    this.historyService.toggleFavorite(link);
  }
}
