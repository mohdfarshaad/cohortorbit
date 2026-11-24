"use client";

import {
  ChevronDown,
  ExternalLink,
  LogOut,
  Settings,
  User,
} from "lucide-react";
import Link from "next/link";

import { ModeToggle } from "@/components/settings/ModeToggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useAuth } from "@/providers/AuthProvider";
import Breadcrumbs from "../common/Breadcrumps";
import { BRAND_NAME } from "@/config/brand";

export function InstructorNavbar() {
  const { user, logout } = useAuth();

  const initials =
    user?.fullName
      ?.split(/\s+/)
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "I";

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 px-4 backdrop-blur md:px-6">
      <div className="flex h-16 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-6" />

          <Link
            href="/studio"
            className="hidden shrink-0 text-lg font-semibold tracking-tight sm:block"
          >
            {BRAND_NAME} Studio
          </Link>

          <Separator orientation="vertical" className="hidden h-6 sm:block" />

          <div className="min-w-0">
            <Breadcrumbs />
          </div>
        </div>

        {user && (
          <div className="flex shrink-0 items-center gap-1">
            <ModeToggle />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex shrink-0 items-center gap-2 px-2"
                >
                  <Avatar className="size-8 border">
                    <AvatarImage src={user.avatarUrl || undefined} />
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>

                  <div className="hidden flex-col items-start text-left md:flex">
                    <span className="max-w-40 truncate text-xs font-semibold">
                      {user.fullName}
                    </span>
                    <span className="max-w-40 truncate text-xs text-muted-foreground">
                      Instructor
                    </span>
                  </div>

                  <ChevronDown className="hidden size-4 text-muted-foreground md:block" />
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-medium">{user.fullName}</span>
                    <span className="text-xs text-muted-foreground">
                      {user.email}
                    </span>
                  </div>
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                <DropdownMenuGroup>
                  <DropdownMenuItem asChild>
                    <Link href="/learn">
                      <ExternalLink className="mr-2 size-4" />
                      View marketplace
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem asChild>
                    <Link href="/studio/settings">
                      <User className="mr-2 size-4" />
                      Profile
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem asChild>
                    <Link href="/studio/settings">
                      <Settings className="mr-2 size-4" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuGroup>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() => void logout()}
                >
                  <LogOut className="mr-2 size-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
    </header>
  );
}
