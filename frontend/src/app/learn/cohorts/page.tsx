"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Compass,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";

import { CohortProductCard } from "@/components/cohort/CohortProductCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import useCohorts from "@/hooks/useCohorts";
import useEnrollment from "@/hooks/useEnrollment";
import type { CohortProduct } from "@/lib/types/cohort.types";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";

type CohortSort = "upcoming" | "popular" | "price-low" | "price-high";

const sortOptions: Array<{ value: CohortSort; label: string }> = [
  { value: "upcoming", label: "Starting soon" },
  { value: "popular", label: "Most popular" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
];

function isCohortSort(value: string): value is CohortSort {
  return sortOptions.some((option) => option.value === value);
}

function sortCohorts(cohorts: CohortProduct[], sort: CohortSort): CohortProduct[] {
  const sorted = [...cohorts];

  switch (sort) {
    case "popular":
      return sorted.sort(
        (first, second) => second._count.members - first._count.members,
      );
    case "price-low":
      return sorted.sort(
        (first, second) =>
          (first.course.price ?? 0) - (second.course.price ?? 0),
      );
    case "price-high":
      return sorted.sort(
        (first, second) =>
          (second.course.price ?? 0) - (first.course.price ?? 0),
      );
    case "upcoming":
    default:
      return sorted.sort(
        (first, second) =>
          new Date(first.startDate).getTime() -
          new Date(second.startDate).getTime(),
      );
  }
}

export default function StudentCohortsPage() {
  const { user, loading: authLoading } = useAuth();
  const {
    discoverCohorts,
    memberships,
    loading,
    error,
    fetchDiscoverCohorts,
    fetchMyCohorts,
  } = useCohorts();
  const { enrolledCourseIds, getStudentCourses } = useEnrollment();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<CohortSort>("upcoming");

  const isStudent = user?.role === Role.STUDENT;

  useEffect(() => {
    void fetchDiscoverCohorts();
  }, [fetchDiscoverCohorts]);

  useEffect(() => {
    if (authLoading || !isStudent) return;
    void fetchMyCohorts();
    void getStudentCourses();
  }, [authLoading, isStudent, fetchMyCohorts, getStudentCourses]);

  const myCohortIds = useMemo(
    () => new Set(memberships.map((membership) => membership.cohortId)),
    [memberships],
  );

  const filteredCohorts = useMemo(() => {
    const term = search.trim().toLowerCase();
    const results = discoverCohorts.filter((cohort) => {
      if (!term) return true;

      const searchable = [
        cohort.name,
        cohort.description,
        cohort.course.title,
        cohort.instructor.fullName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchable.includes(term);
    });

    return sortCohorts(results, sort);
  }, [discoverCohorts, search, sort]);

  const totalLearners = useMemo(
    () =>
      discoverCohorts.reduce(
        (sum, cohort) => sum + cohort._count.members,
        0,
      ),
    [discoverCohorts],
  );

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 md:py-12">
      <section className="relative overflow-hidden rounded-3xl border bg-gradient-to-br from-primary/10 via-background to-muted/60 px-6 py-10 sm:px-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full bg-primary/10 blur-3xl"
        />

        <div className="relative grid gap-8 lg:grid-cols-[1.4fr_0.6fr] lg:items-center">
          <div className="space-y-5">
            <BadgeLike />

            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Cohorts are courses with people in the room.
            </h1>

            <p className="max-w-2xl text-muted-foreground">
              Join a scheduled cohort to learn with a small group, attend live
              sessions, and finish with feedback from your instructor. Every
              cohort includes the full course.
            </p>

            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="#discover">
                  Explore cohorts
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/learn/catalog">Browse courses</Link>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            <Stat label="Active cohorts" value={String(discoverCohorts.length)} />
            <Stat label="Learners in cohorts" value={String(totalLearners)} />
          </div>
        </div>
      </section>

      {isStudent && memberships.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-primary">Your groups</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                My cohorts
              </h2>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/learn/sessions">
                <CalendarDays className="mr-2 size-4" />
                Live sessions
              </Link>
            </Button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {memberships.map((membership) => (
              <CohortProductCard
                key={membership.id}
                cohort={membership.cohort}
                isMember
              />
            ))}
          </div>
        </section>
      )}

      <section id="discover" className="space-y-5 scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-primary">Discover</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight">
              Upcoming cohorts
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Small groups, scheduled live sessions, and a clear finish line.
            </p>
          </div>

          {!user && (
            <Button asChild variant="outline">
              <Link href={`/login?next=${encodeURIComponent("/learn/cohorts")}`}>
                Sign in to join
              </Link>
            </Button>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              aria-label="Search cohorts"
              placeholder="Search by cohort, course, or instructor"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-11 pl-9 pr-10"
            />
            {search && (
              <Button
                aria-label="Clear search"
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 size-9 -translate-y-1/2"
                onClick={() => setSearch("")}
              >
                <X className="size-4" />
              </Button>
            )}
          </div>

          <Select
            value={sort}
            onValueChange={(value) => {
              if (isCohortSort(value)) setSort(value);
            }}
          >
            <SelectTrigger className="h-11 w-full sm:w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {error && (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
              <p className="font-medium">Cohorts could not be loaded</p>
              <p className="text-sm text-muted-foreground">{error}</p>
              <Button variant="outline" onClick={() => void fetchDiscoverCohorts()}>
                Try again
              </Button>
            </CardContent>
          </Card>
        )}

        {loading && discoverCohorts.length === 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-80 rounded-xl" />
            ))}
          </div>
        ) : filteredCohorts.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCohorts.map((cohort) => (
              <CohortProductCard
                key={cohort.id}
                cohort={cohort}
                isMember={myCohortIds.has(cohort.id)}
                enrolled={enrolledCourseIds.includes(cohort.courseId)}
              />
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
              <Compass className="size-9 text-muted-foreground" />
              <h3 className="font-semibold">
                {search ? "No cohorts match that search" : "No upcoming cohorts yet"}
              </h3>
              <p className="max-w-md text-sm text-muted-foreground">
                {search
                  ? "Try a different cohort, course, or instructor name."
                  : "New cohorts are scheduled regularly. Browse courses to find one that fits."}
              </p>
              {search ? (
                <Button variant="outline" onClick={() => setSearch("")}>
                  Clear search
                </Button>
              ) : (
                <Button asChild>
                  <Link href="/learn/catalog">Browse courses</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </section>

      <section className="grid gap-4 rounded-2xl border bg-muted/40 p-6 sm:grid-cols-3">
        <Benefit
          icon={<Users className="size-4" />}
          title="Learn with peers"
          description="A small group keeps you accountable and makes questions easier to ask."
        />
        <Benefit
          icon={<CalendarDays className="size-4" />}
          title="Scheduled sessions"
          description="Live sessions are already on the calendar, so you always know what is next."
        />
        <Benefit
          icon={<Sparkles className="size-4" />}
          title="Instructor feedback"
          description="Get direct feedback on your work from the person who built the course."
        />
      </section>
    </div>
  );
}

function BadgeLike() {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1.5 text-sm text-muted-foreground">
      <Users className="size-4 text-primary" />
      Cohort learning
    </span>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border bg-background/80 p-4">
      <p className="text-2xl font-semibold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function Benefit({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="space-y-1.5">
      <p className="flex items-center gap-2 text-sm font-medium">
        <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary">
          {icon}
        </span>
        {title}
      </p>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
