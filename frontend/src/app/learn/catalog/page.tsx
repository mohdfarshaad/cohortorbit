"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Search, SlidersHorizontal, X } from "lucide-react";

import { LearnCourseCard } from "@/components/learn/LearnCourseCard";
import { CoursesSkeleton } from "@/components/CoursesSkelton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import useCourses from "@/hooks/useCourses";
import useEnrollment from "@/hooks/useEnrollment";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";

type SortOrder = "featured" | "price-low" | "price-high";

export default function CourseCatalogPage() {
  const { user, loading: authLoading } = useAuth();
  const { courses, loading, error, fetchAllCourses } = useCourses();
  const { enrolledCourseIds, getStudentCourses } = useEnrollment();
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("featured");

  useEffect(() => {
    fetchAllCourses();
  }, [fetchAllCourses]);

  useEffect(() => {
    if (authLoading || user?.role !== Role.STUDENT) return;
    getStudentCourses();
  }, [authLoading, user, getStudentCourses]);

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
      <header className="max-w-2xl space-y-3">
        <p className="text-sm font-medium text-primary">The course library</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Find your next skill
        </h1>
        <p className="text-muted-foreground">
          Browse published courses and find a practical way to keep growing.
        </p>
      </header>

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
            onChange={(event) => setSortOrder(event.target.value as SortOrder)}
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
            <Button variant="outline" onClick={fetchAllCourses}>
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
