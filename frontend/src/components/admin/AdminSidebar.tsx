"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronRight,
  CreditCard,
  LayoutDashboard,
  ShieldCheck,
  Users,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import type { NavItem } from "@/lib/types/navigation.types";
import { BRAND_NAME } from "@/config/brand";

const adminItems: readonly NavItem[] = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Instructors", href: "/admin/users", icon: Users },
  { label: "Billing & plans", href: "/admin/billing", icon: CreditCard },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar
      variant="sidebar"
      collapsible="icon"
      className="border-r border-sidebar-border"
    >
      <SidebarHeader className="px-3 pb-5 pt-5">
        <Link
          href="/admin"
          className="flex min-h-11 items-center gap-3 overflow-hidden rounded-xl px-1 transition-opacity hover:opacity-80"
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <ShieldCheck className="size-[22px]" strokeWidth={2.1} />
          </div>

          <div className="flex min-w-0 flex-col group-data-[collapsible=icon]:hidden">
            <span className="truncate text-[15px] font-bold tracking-tight">
              {BRAND_NAME}
            </span>
            <span className="text-xs text-muted-foreground">
              Platform workspace
            </span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup className="p-0">
          <SidebarGroupLabel className="mb-2 h-7 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/80">
            Administration
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {adminItems.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

                const Icon = item.icon ?? LayoutDashboard;

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.label}
                      className={[
                        "relative h-10 rounded-lg px-3 transition-all duration-200",
                        "text-[13px] font-medium",
                        "hover:bg-sidebar-accent/80",
                        "group-data-[collapsible=icon]:!size-10",
                        "group-data-[collapsible=icon]:!p-0",
                        isActive
                          ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground shadow-sm"
                          : "text-sidebar-foreground/75",
                      ].join(" ")}
                    >
                      <Link
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                      >
                        {isActive && (
                          <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-primary" />
                        )}

                        <Icon
                          className={[
                            "size-[18px] shrink-0",
                            isActive ? "text-primary" : "text-muted-foreground",
                          ].join(" ")}
                          strokeWidth={isActive ? 2.2 : 1.8}
                        />

                        <span className="flex-1 truncate">{item.label}</span>

                        {isActive && (
                          <ChevronRight
                            className="ml-auto size-3.5 text-primary group-data-[collapsible=icon]:hidden"
                            strokeWidth={2.2}
                          />
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
