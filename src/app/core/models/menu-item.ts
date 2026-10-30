export interface ToolItem {
  name: string;
  routerLink: string;
  faIcon: string;
  description: string;
  category: string;
  keywords: string[];
}

export interface MenuGroup {
  name: string;
  categoryKey: string;
  isExpanded: boolean;
  items: ToolItem[];
}

export class MenuItem {
  name: string = '';
  icon?: string;
  routerLink?: string;
  description?: string;
  category?: string;
  keywords?: string[];
  items?: MenuItem[];
}
