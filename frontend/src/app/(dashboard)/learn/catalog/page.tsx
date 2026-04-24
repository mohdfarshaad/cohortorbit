"use client";

import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import useCourses from "@/hooks/useCourses";
import Image from "next/image";
import CourseCard from "@/components/course/CourseCard";
import useEnrollment from "@/hooks/useEnrollment";
import { CoursesSkeleton } from "@/components/CoursesSkelton";

function CourseCataloguePage() {
  const { loading, courses, fetchAllCourses } = useCourses();
  const [search, setSearch] = useState("");
  const { isCourseEnrolled, getStudentCourses } = useEnrollment();

  useEffect(() => {
    fetchAllCourses();
    getStudentCourses();
  }, [fetchAllCourses, getStudentCourses]);

  const unEnrolledCourses = courses.filter(
    (course) => !isCourseEnrolled(course.id),
  );

  const filteredCourses = useMemo(() => {
  let result = unEnrolledCourses ? [...unEnrolledCourses] : [];
  if (search) {
    result = result.filter((course) =>
      `${course.title} ${course.description}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }
  return result.sort((a, b) => (a.price || 0) - (b.price || 0));
}, [unEnrolledCourses, search]);


  if (loading) {
    return <CoursesSkeleton />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-2 space-y-8">
      <div className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight">
          Course Catalog
        </h1>
        <p className="text-muted-foreground text-sm">
          Discover courses and start learning new skills today.
        </p>
      </div>
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search courses..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>
      {filteredCourses && filteredCourses.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredCourses.map((course) => (
            <CourseCard
              course={course}
              key={course.id}
              isEnrolled={isCourseEnrolled(course.id)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
          <Image
            src="/no-data.svg"
            alt="No results"
            width={180}
            height={180}
            className="opacity-80"
          />

          <h3 className="text-lg font-semibold">No courses found</h3>

          <p className="text-sm text-muted-foreground">
            Try searching with a different keyword.
          </p>
        </div>
      )}
    </div>
  );
}

export default CourseCataloguePage;
