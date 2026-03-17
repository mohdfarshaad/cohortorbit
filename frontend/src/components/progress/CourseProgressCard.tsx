import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export function CourseProgressCard() {
  const progress = 62;

  return (
    <Card className="overflow-hidden hover:shadow-lg transition">
      <div className="aspect-video w-full bg-muted flex items-center justify-center">
        <span className="text-muted-foreground text-sm">Course Thumbnail</span>
      </div>
      <CardContent className="p-4 space-y-3">
        <div className="font-semibold leading-tight">
          Introduction to Robotics
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} />
        </div>
        <Button size="sm" className="w-full">
          Continue Learning
        </Button>
      </CardContent>
    </Card>
  );
}
