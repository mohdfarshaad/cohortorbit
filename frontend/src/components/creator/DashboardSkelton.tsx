"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";

function StatCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-6 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="h-10 w-10 rounded-lg bg-muted" />
          <div className="h-5 w-12 rounded bg-muted" />
        </div>

        <div className="mt-4 space-y-2">
          <div className="h-8 w-16 bg-muted rounded" />
          <div className="h-4 w-24 bg-muted rounded" />
        </div>

        <div className="h-3 w-32 bg-muted rounded mt-2" />
      </CardContent>
    </Card>
  );
}

function CourseItemSkeleton() {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg border animate-pulse">
      <div className="space-y-2">
        <div className="h-4 w-40 bg-muted rounded" />
        <div className="h-3 w-24 bg-muted rounded" />
      </div>
      <div className="h-5 w-16 bg-muted rounded" />
    </div>
  );
}

export default function DashboardSkeleton() {
  return (
    <div className="space-y-8 pb-8 p-8">
      {/* Banner */}
      <div className="rounded-3xl p-8 animate-pulse">
        <div className="h-8 w-48 bg-muted rounded mb-4" />
        <div className="flex gap-3">
          <div className="h-10 w-32 bg-muted rounded" />
          <div className="h-10 w-40 bg-muted rounded" />
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-6 md:grid-cols-3">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>

      {/* Bottom Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Courses */}
        <Card>
          <CardHeader>
            <div className="h-5 w-40 bg-muted rounded animate-pulse" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <CourseItemSkeleton key={i} />
            ))}
          </CardContent>
        </Card>

        {/* Chart Skeleton */}
        <Card>
          <CardHeader>
            <div className="h-5 w-48 bg-muted rounded animate-pulse" />
          </CardHeader>
          <CardContent className="h-60 flex items-end gap-2 px-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="w-full bg-muted rounded-t-sm animate-pulse"
                style={{ height: `${20 + i * 10}%` }}
              />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
