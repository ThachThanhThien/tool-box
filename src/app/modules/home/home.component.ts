import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AppConst } from '../../shared/app-const';
import { MenuGroup, ToolItem } from '../../core/models/menu-item';
import { ToolHistoryService } from '../../core/services/tool-history.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  public historyService = inject(ToolHistoryService);

  readonly menuGroups: MenuGroup[] = AppConst.appMenu;
  readonly allTools: ToolItem[] = AppConst.getAllTools();

  get favoriteTools(): ToolItem[] {
    const favLinks = this.historyService.favorites();
    return this.allTools.filter(t => favLinks.includes(t.routerLink));
  }

  get recentTools(): ToolItem[] {
    const recentLinks = this.historyService.recents();
    return recentLinks
      .map(link => this.allTools.find(t => t.routerLink === link))
      .filter((t): t is ToolItem => !!t)
      .slice(0, 6);
  }

  isFavorite(link: string): boolean {
    return this.historyService.isFavorite(link);
  }

  toggleFavorite(link: string): void {
    this.historyService.toggleFavorite(link);
  }
}
