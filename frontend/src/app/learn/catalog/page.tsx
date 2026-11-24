"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";

import { LearnCourseCard } from "@/components/learn/LearnCourseCard";
import { CoursesSkeleton } from "@/components/common/CoursesSkelton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import useCourses from "@/hooks/useCourses";
import useEnrollment from "@/hooks/useEnrollment";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";

const sortOptions = ["featured", "price-low", "price-high"] as const;

type SortOrder = (typeof sortOptions)[number];

function isSortOrder(value: string): value is SortOrder {
  return sortOptions.some((option) => option === value);
}

export default function CourseCatalogPage() {
  const { user, loading: authLoading } = useAuth();
  const { courses, loading, error, fetchAllCourses } = useCourses();
  const { enrolledCourseIds, getStudentCourses } = useEnrollment();
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("featured");

  useEffect(() => {
    void fetchAllCourses();
  }, [fetchAllCourses]);

  useEffect(() => {
    if (authLoading || user?.role !== Role.STUDENT) return;
    void getStudentCourses();
  }, [authLoading, user, getStudentCourses]);

  const instructorCount = useMemo(
    () =>
      new Set(
        courses
          .map((course) => course.instructor?.id)
          .filter((id): id is string => Boolean(id)),
      ).size,
    [courses],
  );

  const filteredCourses = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    const results = courses.filter((course) => {
      const searchableText = [
        course.title,
        course.description,
        course.instructor?.fullName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase();

      return !term || searchableText.includes(term);
    });

    if (sortOrder === "price-low") {
      results.sort((first, second) => first.price - second.price);
    } else if (sortOrder === "price-high") {
      results.sort((first, second) => second.price - first.price);
    }

    return results;
  }, [courses, search, sortOrder]);

  if (loading && courses.length === 0) {
    return <CoursesSkeleton />;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 md:py-12">
      <section className="relative overflow-hidden rounded-3xl border bg-gradient-to-br from-primary/10 via-background to-muted/60 px-6 py-8 sm:px-10 sm:py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-primary/10 blur-3xl"
        />
        <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <Badge variant="secondary">The course library</Badge>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Find your next skill
            </h1>
            <p className="text-muted-foreground">
              Browse practical courses from instructors who do the work. Every
              course opens a path into a cohort and a live calendar.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button asChild variant="outline">
                <Link href="/learn/cohorts">
                  <Users className="mr-2 size-4" />
                  Browse cohorts
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:min-w-64">
            <div className="rounded-2xl border bg-background/80 p-4 backdrop-blur">
              <p className="text-2xl font-semibold tracking-tight">
                {courses.length}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Published courses
              </p>
            </div>
            <div className="rounded-2xl border bg-background/80 p-4 backdrop-blur">
              <p className="text-2xl font-semibold tracking-tight">
                {instructorCount}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Instructors
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            aria-hidden="true"
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            aria-label="Search courses"
            placeholder="Search by course or instructor"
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
        <label className="flex h-11 items-center gap-2 rounded-md border bg-background px-3 text-sm text-muted-foreground">
          <SlidersHorizontal aria-hidden="true" className="size-4" />
          <span className="sr-only">Sort courses</span>
          <select
            value={sortOrder}
            onChange={(event) => {
              if (isSortOrder(event.target.value)) {
                setSortOrder(event.target.value);
              }
            }}
            className="h-full min-w-36 bg-transparent text-foreground outline-none"
          >
            <option value="featured">Featured</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>
        </label>
      </div>

      {error ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <h2 className="font-semibold">We couldn&apos;t load the catalog</h2>
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={() => void fetchAllCourses()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : filteredCourses.length > 0 ? (
        <>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {filteredCourses.length}{" "}
            {filteredCourses.length === 1 ? "course" : "courses"}
            {search ? ` matching “${search.trim()}”` : ""}
          </p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredCourses.map((course) => (
              <LearnCourseCard
                key={course.id}
                course={course}
                enrolled={enrolledCourseIds.includes(course.id)}
              />
            ))}
          </div>
        </>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
            <Image
              src="/images/no-course-results.png"
              alt=""
              width={128}
              height={128}
              className="opacity-80"
            />
            <div className="space-y-1">
              <h2 className="font-semibold">
                {search ? "No courses match that search" : "No courses available yet"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {search
                  ? "Try a different title or instructor name."
                  : "Published courses will appear here when they are ready."}
              </p>
            </div>
            {search && (
              <Button variant="outline" onClick={() => setSearch("")}>
                Clear search
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
