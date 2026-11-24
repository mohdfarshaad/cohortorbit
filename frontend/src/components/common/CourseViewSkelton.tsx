"use client";

import { Card, CardContent } from "@/components/ui/card";

function LessonSkeleton() {
  return (
    <div className="border rounded-lg p-4 space-y-2">
      <div className="h-5 w-1/2 bg-muted rounded" />
      <div className="h-4 w-full bg-muted rounded" />
    </div>
  );
}

function CourseCardSkeleton({
  showProgress = false,
}: {
  showProgress?: boolean;
}) {
  return (
    <Card className="lg:sticky lg:top-24">
      <CardContent className="p-6 space-y-5 animate-pulse">
        <div className="aspect-video w-full bg-muted rounded" />

        {showProgress ? (
          <div className="space-y-2">
            <div className="h-4 w-32 bg-muted rounded" />
            <div className="h-2 w-full bg-muted rounded" />
          </div>
        ) : (
          <>
            <div className="h-5 w-3/4 bg-muted rounded" />
            <div className="h-4 w-full bg-muted rounded" />
            <div className="h-6 w-24 bg-muted rounded" />
          </>
        )}

        <div className="h-10 w-full bg-muted rounded" />
      </CardContent>
    </Card>
  );
}

export default function CourseViewSkeleton({
  showProgress = false,
}: {
  showProgress?: boolean;
}) {
  return (
    <div className="container mx-auto max-w-7xl px-4 py-6 md:py-10 animate-pulse">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT */}
        <div className="lg:col-span-2 space-y-8">
          {/* Header */}
          <div className="space-y-3">
            <div className="h-8 w-2/3 bg-muted rounded" />
            <div className="h-5 w-full bg-muted rounded" />
            <div className="h-4 w-32 bg-muted rounded" />
          </div>

          {/* Mobile Card */}
          <div className="block lg:hidden">
            <CourseCardSkeleton showProgress={showProgress} />
          </div>

          {/* Lessons */}
          <div className="space-y-4">
            <div className="h-6 w-48 bg-muted rounded" />
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <LessonSkeleton key={i} />
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="hidden lg:block">
          <CourseCardSkeleton showProgress={showProgress} />
        </div>
      </div>
    </div>
  );
}
