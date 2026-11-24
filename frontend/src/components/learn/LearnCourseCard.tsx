"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Star } from "lucide-react";

import { WishlistButton } from "@/components/marketplace/WishlistButton";
import { RatingStars } from "@/components/reviews/RatingStars";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Course } from "@/lib/types/course.types";

interface LearnCourseCardProps {
  course: Course;
  enrolled?: boolean;
  progress?: number | null;
}

export function LearnCourseCard({
  course,
  enrolled = false,
  progress,
}: LearnCourseCardProps) {
  const href = enrolled
    ? `/learn/courses/${course.slug}`
    : `/learn/catalog/${course.slug}`;
  const reviewCount = course.reviewCount ?? 0;
  const averageRating = course.averageRating ?? 0;
  const showProgress = enrolled && typeof progress === "number";

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lg">
      <div className="relative">
        <Link
          href={href}
          aria-label={`View ${course.title}`}
          className="relative block aspect-[16/10] overflow-hidden bg-muted"
        >
          <Image
            src={course.thumbnailUrl || "/images/thumbnail_placeholder.jpeg"}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <Badge className="absolute left-3 top-3">
            {enrolled
              ? "In your library"
              : course.price > 0
                ? "Course"
                : "Free"}
          </Badge>
        </Link>

        <div className="absolute right-3 top-3">
          <WishlistButton courseId={course.id} />
        </div>
      </div>

      <CardContent className="flex-1 space-y-3 p-4">
        <div className="space-y-1">
          <Link
            href={href}
            className="line-clamp-2 font-semibold leading-6 hover:underline"
          >
            {course.title}
          </Link>
          {course.instructor?.fullName && (
            <p className="text-sm text-muted-foreground">
              {course.instructor.fullName}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {reviewCount > 0 ? (
            <span className="inline-flex items-center gap-1.5">
              <RatingStars rating={averageRating} size="sm" />
              <span className="font-medium text-foreground">
                {averageRating.toFixed(1)}
              </span>
              <span>({reviewCount})</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1">
              <Star className="size-3.5" />
              New course
            </span>
          )}

          {typeof course.lessonCount === "number" && course.lessonCount > 0 && (
            <span>
              {course.lessonCount}{" "}
              {course.lessonCount === 1 ? "lesson" : "lessons"}
            </span>
          )}
        </div>

        <p className="line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
          {course.description || "Explore the course to learn more."}
        </p>

        {showProgress && (
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-1.5" />
          </div>
        )}
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-3 p-4 pt-0">
        <span className="font-semibold">
          {enrolled
            ? "Continue learning"
            : course.price > 0
              ? `₹${course.price.toLocaleString("en-IN")}`
              : "Free"}
        </span>
        <Button asChild size="sm" variant={enrolled ? "default" : "outline"}>
          <Link href={href}>
            {enrolled ? (
              <>
                <BookOpen className="mr-2 size-4" />
                Continue
              </>
            ) : (
              <>
                Explore
                <ArrowUpRight className="ml-2 size-4" />
              </>
            )}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
