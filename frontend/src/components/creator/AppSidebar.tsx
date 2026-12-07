"use client";

import {
  BookOpen,
  CalendarDays,
  ChevronRight,
  GraduationCap,
  Home,
  MessageCircle,
  Settings2,
  ShoppingBag,
  Users,
} from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";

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
import { BRAND_NAME } from "@/config/brand";

const items = [
  { title: "Dashboard", url: "/studio", icon: Home },
  { title: "My Courses", url: "/studio/courses", icon: BookOpen },
  { title: "Cohorts & Sessions", url: "/studio/cohorts", icon: CalendarDays },
  { title: "Community", url: "/studio/community", icon: MessageCircle },
  { title: "Enrollments", url: "/studio/enrollments", icon: Users },
  { title: "Orders", url: "/studio/orders", icon: ShoppingBag },
  { title: "Settings", url: "/studio/settings", icon: Settings2 },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar
      variant="sidebar"
      collapsible="icon"
      className="border-r border-sidebar-border"
    >
      {/* Brand */}
      <SidebarHeader className="px-3 pb-5 pt-5">
        <Link
          href="/studio"
          className="flex min-h-11 items-center gap-3 overflow-hidden rounded-xl px-1 transition-opacity hover:opacity-80"
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <GraduationCap className="size-[22px]" strokeWidth={2.1} />
          </div>

          <div className="flex min-w-0 flex-col group-data-[collapsible=icon]:hidden">
            <span className="truncate text-[15px] font-bold tracking-tight">
              {BRAND_NAME}
            </span>
            <span className="text-xs text-muted-foreground">
              Studio workspace
            </span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup className="p-0">
          <SidebarGroupLabel className="mb-2 h-7 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/80">
            Workspace
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {items.map((item) => {
                const isActive =
                  item.url === "/studio"
                    ? pathname === "/studio"
                    : pathname === item.url ||
                      pathname.startsWith(`${item.url}/`) ||
                      (item.url === "/studio/cohorts" &&
                        pathname.startsWith("/studio/sessions"));

                const Icon = item.icon;

                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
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
                        href={item.url}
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

                        <span className="flex-1 truncate">{item.title}</span>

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
