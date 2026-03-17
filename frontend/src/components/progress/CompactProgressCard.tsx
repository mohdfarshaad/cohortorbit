import { Course } from "@/lib/types/course.types";
import { Card } from "../ui/card";
import { Progress } from "../ui/progress";
import Image from "next/image";
import { CourseProgress } from "@/lib/types/progress.types";

export function CompactProgressCard({
  course,
  progressData,
}: {
  course: Course;
  progressData: CourseProgress;
}) {
  const percentage = progressData?.percentage ?? 0;

  return (
    <Card className="p-3 border-2 border-primary/5 hover:border-primary/20 transition-all shadow-sm">
      <div className="flex gap-3">
        <div className="w-32 aspect-video relative bg-muted rounded-md overflow-hidden shrink-0">
          <Image
            src={course.thumbnailUrl || "/images/thumbnail_placeholder.jpeg"}
            alt={course.title}
            fill
            className="object-cover"
          />
        </div>
        <div className="flex flex-col justify-between flex-1 min-w-0">
          <div>
            <div className="font-semibold text-sm truncate">{course.title}</div>
            <div className="text-xs text-muted-foreground mt-1">
              Lesson {progressData?.completedLessons ?? 0} of{" "}
              {progressData?.totalLessons ?? 0}
            </div>
          </div>
        </div>
      </div>
      <div className="mt-3 space-y-1">
        <div className="flex justify-end">
          <span className="text-[10px] font-bold text-primary">
            {Math.round(percentage)}%
          </span>
        </div>
        <Progress value={percentage} className="h-1.5" />
      </div>
    </Card>
  );
}
