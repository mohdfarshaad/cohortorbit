"use client";

import Link from "next/link";
import { GraduationCap } from "lucide-react";
import type { ReactNode } from "react";

import { ModeToggle } from "@/components/settings/ModeToggle";
import { Button } from "@/components/ui/button";
import { BRAND_NAME } from "@/config/brand";

interface AuthShellProps {
  eyebrow?: string;
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-32 -top-24 size-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-32 -right-24 size-96 rounded-full bg-primary/5 blur-3xl" />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-6 sm:px-6">
        <Link
          href="/learn"
          className="flex items-center gap-2.5 text-lg font-semibold tracking-tight"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <GraduationCap className="size-5" />
          </span>
          {BRAND_NAME}
        </Link>

        <div className="flex items-center gap-1">
          <ModeToggle />
          <Button asChild variant="ghost" size="sm">
            <Link href="/learn">Explore courses</Link>
          </Button>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
            <div className="space-y-1.5">
              {eyebrow && (
                <p className="text-sm font-medium text-primary">{eyebrow}</p>
              )}
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {title}
              </h1>
              <p className="text-sm leading-6 text-muted-foreground">
                {description}
              </p>
            </div>

            <div className="mt-6">{children}</div>
          </div>

          {footer && (
            <div className="mt-6 text-center text-sm text-muted-foreground">
              {footer}
            </div>
          )}
        </div>
      </main>

      <footer className="relative z-10 py-6 text-center text-xs text-muted-foreground">
        Cohorts, courses, and live sessions for people who learn by doing.
      </footer>
    </div>
  );
}
