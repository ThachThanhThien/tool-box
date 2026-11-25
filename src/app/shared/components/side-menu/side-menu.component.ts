import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { AppConst } from '../../app-const';
import { MenuGroup, ToolItem } from '../../../core/models/menu-item';
import { ToolHistoryService } from '../../../core/services/tool-history.service';

@Component({
  selector: 'app-side-menu',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  templateUrl: './side-menu.component.html',
  styleUrl: './side-menu.component.scss'
})
export class SideMenuComponent {
  private router = inject(Router);
  private historyService = inject(ToolHistoryService);

  menu: MenuGroup[] = AppConst.appMenu.map(group => ({
    ...group,
    isExpanded: false
  }));
  currentUrl = '';
  readonly allTools: ToolItem[] = AppConst.getAllTools();
  readonly totalToolsCount = this.allTools.length;

  constructor() {
    this.syncCurrentUrl(this.router.url);
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.syncCurrentUrl(event.urlAfterRedirects || event.url);
      });
  }

  get pinnedTools(): ToolItem[] {
    const favLinks = this.historyService.favorites();
    return favLinks
      .map(link => this.allTools.find(t => t.routerLink === link))
      .filter((t): t is ToolItem => !!t);
  }

  private syncCurrentUrl(url: string): void {
    this.currentUrl = url;
    const clean = url.split(/[?#]/)[0].replace(/^\//, '');
    if (clean) {
      const activeGroup = this.menu.find(g => g.items.some(i => i.routerLink === clean));
      if (activeGroup) {
        this.menu.forEach(g => {
          g.isExpanded = g === activeGroup;
        });
      }
    }
  }

  isRouteActive(link: string): boolean {
    const cleanCurrent = this.currentUrl.split(/[?#]/)[0].replace(/^\//, '');
    const cleanTarget = link.replace(/^\//, '');
    return cleanCurrent === cleanTarget;
  }

  toggleGroup(group: MenuGroup): void {
    group.isExpanded = !group.isExpanded;
  }

  getCategoryKey(categoryName: string): string {
    return AppConst.getCategoryKey(categoryName);
  }
}
