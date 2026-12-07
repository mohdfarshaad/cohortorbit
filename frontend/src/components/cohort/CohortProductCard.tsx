"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  Radio,
  Sparkles,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCohortDateRange, formatPrice, getCohortProductStats } from "@/lib/cohort";
import type { Cohort } from "@/lib/types/cohort.types";

interface CohortProductCardProps {
  cohort: Cohort;
  isMember?: boolean;
  enrolled?: boolean;
  showCourse?: boolean;
}

export function CohortProductCard({
  cohort,
  isMember = false,
  enrolled = false,
  showCourse = true,
}: CohortProductCardProps) {
  const stats = getCohortProductStats(cohort);
  const price = cohort.course.price ?? 0;
  const instructorInitial = cohort.instructor.fullName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lg">
      <div className="relative min-h-32 overflow-hidden border-b bg-gradient-to-br from-primary/15 via-primary/5 to-background p-5">
        {cohort.imageUrl && (
          <Image
            src={cohort.imageUrl}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, 33vw"
            className="object-cover"
          />
        )}
        {cohort.imageUrl && (
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/65 to-background/25" />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-primary/10 blur-2xl"
        />

        <div className="relative z-10 flex items-start justify-between gap-3">
          <div className="space-y-1.5">
            <Badge variant="secondary" className="gap-1">
              <Sparkles className="size-3" />
              Cohort
            </Badge>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarDays className="size-3.5" />
              {formatCohortDateRange(cohort)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-lg font-semibold tracking-tight">
              {price > 0 ? formatPrice(price) : "Free"}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {price > 0 ? "course + cohort" : "community access"}
            </p>
          </div>
        </div>

        {isMember && (
          <Badge className="relative mt-4" variant="default">
            Your cohort
          </Badge>
        )}
      </div>

      <CardContent className="flex flex-1 flex-col gap-3 p-5">
        <div className="space-y-1">
          <h3 className="text-base font-semibold leading-6">
            {cohort.name}
          </h3>
          {showCourse && (
            <Link
              href={`/learn/catalog/${cohort.course.slug}`}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {cohort.course.title}
            </Link>
          )}
        </div>

        {cohort.description && (
          <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
            {cohort.description}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock3 className="size-3.5" />
            {stats.durationWeeks} weeks
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="size-3.5" />
            {cohort._count.members} learners
          </span>
          {typeof cohort._count.liveSessions === "number" && (
            <span className="inline-flex items-center gap-1">
              <Radio className="size-3.5" />
              {cohort._count.liveSessions} sessions
            </span>
          )}
        </div>

        <div className="mt-1 flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-full bg-muted text-[11px] font-semibold text-muted-foreground">
            {instructorInitial}
          </span>
          <span className="truncate text-xs text-muted-foreground">
            Led by {cohort.instructor.fullName}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <span className="text-xs font-medium text-muted-foreground">
            {stats.seatsRemaining <= 5
              ? `Only ${stats.seatsRemaining} seats left`
              : `${stats.seatsRemaining} seats available`}
          </span>

          <Button asChild size="sm" variant={isMember ? "outline" : "default"}>
            <Link href={`/learn/cohorts/${cohort.id}`}>
              {isMember
                ? "Open cohort"
                : enrolled
                  ? "Join cohort"
                  : "View cohort"}
              <ArrowRight className="ml-1.5 size-3.5" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
