"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  ChevronDown,
  Compass,
  GraduationCap,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User,
  Users,
} from "lucide-react";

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
import useCart from "@/hooks/useCart";
import useWishlist from "@/hooks/useWishlist";
import type { NavItem } from "@/lib/types/navigation.types";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";
import { BRAND_NAME } from "@/config/brand";

const navItems: readonly NavItem[] = [
  { label: "Browse", href: "/learn/catalog", icon: Compass },
  { label: "Cohorts", href: "/learn/cohorts", icon: Users },
  { label: "Creators", href: "/learn/creators", icon: Sparkles },
  { label: "My learning", href: "/learn/courses", icon: BookOpen },
];

function isActivePath(pathname: string, item: NavItem): boolean {
  return item.exact
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;

  return (
    <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold leading-none text-primary-foreground">
      {count > 9 ? "9+" : count}
    </span>
  );
}

export function StudentNavbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const pathname = usePathname();
  const isStudent = user?.role === Role.STUDENT;

  const initials =
    user?.fullName
      ?.split(/\s+/)
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U";

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Link
          href="/learn"
          className="flex shrink-0 items-center gap-2 font-semibold tracking-tight"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <GraduationCap className="size-4" />
          </span>
          <span className="text-lg">{BRAND_NAME}</span>
        </Link>

        <nav className="hidden min-w-0 flex-1 items-center gap-1 md:flex">
          {navItems.map((item) => {
            const active = isActivePath(pathname, item);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={[
                  "whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-black",
                ].join(" ")}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <ModeToggle />

          {isStudent && (
            <>
              <Button
                asChild
                variant="ghost"
                size="icon"
                className="relative"
                aria-label={`Wishlist${wishlistCount ? `, ${wishlistCount} items` : ""}`}
              >
                <Link href="/learn/wishlist">
                  <Heart className="size-5" />
                  <CountBadge count={wishlistCount} />
                </Link>
              </Button>

              <Button
                asChild
                variant="ghost"
                size="icon"
                className="relative"
                aria-label={`Shopping bag${cartCount ? `, ${cartCount} items` : ""}`}
              >
                <Link href="/learn/cart">
                  <ShoppingBag className="size-5" />
                  <CountBadge count={cartCount} />
                </Link>
              </Button>
            </>
          )}

          {!user ? (
            <div className="flex items-center gap-2 pl-1">
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Sign in</Link>
              </Button>
              <Button asChild size="sm" className="hidden sm:inline-flex">
                <Link href="/register">Get started</Link>
              </Button>
            </div>
          ) : (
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

                  <span className="hidden max-w-32 truncate text-sm font-medium lg:block">
                    {user.fullName}
                  </span>

                  <ChevronDown className="hidden size-4 lg:block" />
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-medium">{user.fullName}</span>
                    <span className="text-xs text-muted-foreground">
                      {user.email}
                    </span>
                  </div>
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                {isStudent && (
                  <>
                    <DropdownMenuGroup>
                      <DropdownMenuItem asChild>
                        <Link href="/learn/wishlist">
                          <Heart className="mr-2 size-4" />
                          Wishlist
                          {wishlistCount > 0 && (
                            <span className="ml-auto text-xs text-muted-foreground">
                              {wishlistCount}
                            </span>
                          )}
                        </Link>
                      </DropdownMenuItem>

                      <DropdownMenuItem asChild>
                        <Link href="/learn/cart">
                          <ShoppingBag className="mr-2 size-4" />
                          Shopping bag
                          {cartCount > 0 && (
                            <span className="ml-auto text-xs text-muted-foreground">
                              {cartCount}
                            </span>
                          )}
                        </Link>
                      </DropdownMenuItem>

                      <DropdownMenuItem asChild>
                        <Link href="/learn/cohorts">
                          <Users className="mr-2 size-4" />
                          My cohorts
                        </Link>
                      </DropdownMenuItem>

                      <DropdownMenuItem asChild>
                        <Link href="/learn/sessions">
                          <CalendarDays className="mr-2 size-4" />
                          Live sessions
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuGroup>

                    <DropdownMenuSeparator />
                  </>
                )}

                {user.role === Role.INSTRUCTOR && (
                  <>
                    <DropdownMenuItem asChild>
                      <Link href="/studio">
                        <LayoutDashboard className="mr-2 size-4" />
                        Instructor studio
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                )}

                {user.role === Role.ADMIN && (
                  <>
                    <DropdownMenuItem asChild>
                      <Link href="/admin">
                        <ShieldCheck className="mr-2 size-4" />
                        Admin console
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                )}

                <DropdownMenuGroup>
                  <DropdownMenuItem asChild>
                    <Link href="/learn/settings">
                      <User className="mr-2 size-4" />
                      Profile
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem asChild>
                    <Link href="/learn/settings">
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
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="size-5" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56 md:hidden">
              <DropdownMenuLabel>Browse Cohort</DropdownMenuLabel>
              <DropdownMenuSeparator />

              {navItems.map((item) => {
                const active = isActivePath(pathname, item);
                const Icon = item.icon ?? Compass;

                return (
                  <DropdownMenuItem key={item.href} asChild>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={active ? "font-medium text-foreground" : ""}
                    >
                      <Icon className="mr-2 size-4" />
                      {item.label}
                    </Link>
                  </DropdownMenuItem>
                );
              })}

              {!user && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/register">Create an account</Link>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
