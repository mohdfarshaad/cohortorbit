import { Card, CardContent } from "../ui/card";

function CourseCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      {/* Thumbnail */}
      <div className="h-40 w-full bg-muted animate-pulse" />

      <CardContent className="p-4 space-y-4 animate-pulse">
        <div className="space-y-2">
          <div className="h-5 w-3/4 bg-muted rounded" />
          <div className="h-4 w-full bg-muted rounded" />
          <div className="h-4 w-5/6 bg-muted rounded" />
        </div>

        <div className="flex justify-between items-center">
          <div className="h-5 w-24 bg-muted rounded" />
          <div className="h-8 w-20 bg-muted rounded" />
        </div>
      </CardContent>
    </Card>
  );
}

export function CoursesSkeleton() {
  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-pulse">
        <div className="h-6 w-40 bg-muted rounded" />

        <div className="h-10 w-full sm:max-w-md bg-muted rounded" />

        <div className="h-10 w-full sm:w-40 bg-muted rounded" />
      </div>

      {/* Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <CourseCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
