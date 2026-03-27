"use client";

import { Card, CardContent, CardFooter } from "@/components/ui/card";

function CourseCardSkeleton() {
  return (
    <div className="flex-none w-70 md:w-75 lg:w-[320px]">
      <Card className="h-full flex flex-col overflow-hidden">
        {/* Thumbnail */}
        <div className="aspect-video w-full bg-muted animate-pulse" />

        <CardContent className="p-4 space-y-2 animate-pulse">
          <div className="h-5 w-3/4 bg-muted rounded" />
          <div className="h-4 w-full bg-muted rounded" />
          <div className="h-4 w-5/6 bg-muted rounded" />
        </CardContent>

        <CardFooter className="mt-auto p-4 pt-0">
          <div className="h-10 w-full bg-muted rounded animate-pulse" />
        </CardFooter>
      </Card>
    </div>
  );
}

export default function LearnPageSkeleton() {
  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-8 md:space-y-10 animate-pulse">
      {/* Banner */}
      <div className="rounded-xl p-6 border">
        <div className="h-8 w-64 bg-muted rounded mb-3" />
        <div className="h-5 w-full max-w-xl bg-muted rounded" />
      </div>

      {/* Continue Learning */}
      <Card className="overflow-hidden border-2">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 p-6 space-y-4">
            <div className="h-5 w-32 bg-muted rounded" />
            <div className="h-6 w-3/4 bg-muted rounded" />

            {/* Progress */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <div className="h-4 w-32 bg-muted rounded" />
                <div className="h-4 w-12 bg-muted rounded" />
              </div>
              <div className="h-2 w-full bg-muted rounded" />
            </div>

            <div className="h-10 w-40 bg-muted rounded-full" />
          </div>

          {/* Image */}
          <div className="hidden md:block bg-muted min-h-40" />
        </div>
      </Card>

      {/* Courses Section */}
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="h-6 w-32 bg-muted rounded" />
            <div className="h-5 w-10 bg-muted rounded-full" />
          </div>

          <div className="h-8 w-20 bg-muted rounded" />
        </div>

        {/* Carousel */}
        <div className="flex gap-6 overflow-hidden">
          {Array.from({ length: 4 }).map((_, i) => (
            <CourseCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
