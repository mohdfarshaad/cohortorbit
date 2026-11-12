"use client";

import { User, Settings, LogOut, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/providers/AuthProvider";
import Breadcrumbs from "./Breadcrumps";
import Link from "next/link";
import { Role } from "@/lib/types/user.types";
import { usePathname } from "next/navigation";

export function Navbar() {
  const { loading, user, logout } = useAuth();

  const pathname = usePathname();

  if (loading) {
    return <NavbarSkeleton />;
  }

  if (!user) {
    return (
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 px-4 backdrop-blur md:px-6">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4">
          <Link
            href="/learn"
            className="whitespace-nowrap text-lg font-semibold tracking-tight"
          >
            Cohort
          </Link>

          <nav className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/learn/catalog"
              className={`hidden rounded-md px-3 py-2 text-sm font-medium transition-colors sm:inline-flex ${
                pathname.startsWith("/learn/catalog")
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              Browse courses
            </Link>
            <Button asChild variant="ghost" size="sm">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/register">Get started</Link>
            </Button>
          </nav>
        </div>
      </header>
    );
  }

  const isInstructor = user.role === Role.INSTRUCTOR;
  const isStudent = user.role === Role.STUDENT;
  const navLinks = [
    { label: "Browse", href: "/learn/catalog" },
    { label: "My learning", href: "/learn/courses" },
  ];
  const getUserInitials = () => {
    if (!user?.fullName) return "U";
    return user.fullName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background backdrop-blur px-4 md:px-6">
      <div className="flex h-16 items-center justify-between gap-2">
        <div className="flex items-center gap-2 md:gap-4 min-w-0">
          {isInstructor ? (
            <>
              <SidebarTrigger />
              <Separator orientation="vertical" className="h-6" />
              <Breadcrumbs />
            </>
          ) : (
            <Link
              href="/learn"
              className="text-lg font-semibold tracking-tight whitespace-nowrap"
            >
              Cohort
            </Link>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 md:gap-4">
          {isStudent && (
            <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-none">
              {navLinks.map((link) => {
                const isActive = pathname.startsWith(link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-3 py-1.5 text-sm rounded-md font-medium transition whitespace-nowrap
  ${
    isActive
      ? "bg-accent text-accent-foreground border border-border"
      : "text-muted-foreground hover:text-foreground hover:bg-accent"
  }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-2 px-2">
                <Avatar className="h-8 w-8 border">
                  <AvatarImage src={user.avatarUrl} />
                  <AvatarFallback>{getUserInitials()}</AvatarFallback>
                </Avatar>

                <div className="hidden lg:flex flex-col items-start text-left">
                  <p className="text-xs font-semibold leading-none">
                    {user.fullName}
                  </p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>

                <ChevronDown className="h-3 w-3 text-muted-foreground hidden lg:block" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium">{user.email}</p>
                  <p className="text-xs text-muted-foreground">
                    {isInstructor ? "Instructor Account" : "Student Account"}
                  </p>
                </div>
              </DropdownMenuLabel>

              <DropdownMenuSeparator />

              <DropdownMenuGroup>
                <DropdownMenuItem asChild>
                  <Link
                    href={
                      user.role === Role.INSTRUCTOR
                        ? "/studio/settings"
                        : "/learn/settings"
                    }
                  >
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link
                    href={
                      user.role === Role.INSTRUCTOR
                        ? "/studio/settings"
                        : "/learn/settings"
                    }
                  >
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuItem className="text-destructive" onClick={logout}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

export function NavbarSkeleton() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background px-4 md:px-6">
      <div className="flex h-16 items-center justify-between gap-2">
        <Skeleton className="h-6 w-28" />
        <div className="flex items-center gap-2 md:gap-4">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-8 w-20 hidden md:block" />
        </div>
      </div>
    </header>
  );
}
