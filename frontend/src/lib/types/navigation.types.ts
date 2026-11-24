import type { ElementType } from "react";

export interface NavItem {
  label: string;
  href: string;
  icon?: ElementType;
  exact?: boolean;
  badge?: string;
}

export interface DashboardNavSection {
  title: string;
  items: readonly NavItem[];
}
