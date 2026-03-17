"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function CourseFormSkeleton() {
  return (
    <div className="w-full px-6 py-8">
      <div className="w-full bg-card rounded-xl border shadow-sm p-8 space-y-8">
        {/* Title */}
        <Skeleton className="h-8 w-48" />

        {/* Thumbnail */}
        <div className="space-y-4">
          <Skeleton className="h-5 w-40" />

          <Skeleton className="w-full max-w-md h-56 rounded-xl" />

          <Skeleton className="h-10 w-40" />
        </div>

        {/* Title Field */}
        <div className="space-y-2">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-10 w-full" />
        </div>

        {/* Slug Field */}
        <div className="space-y-2">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-10 w-full" />
        </div>

        {/* Price Field */}
        <div className="space-y-2">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-10 w-full" />
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-28 w-full" />
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-6 border-t">
          <Skeleton className="h-10 w-36" />
          <Skeleton className="h-10 w-28" />
        </div>
      </div>
    </div>
  );
}
