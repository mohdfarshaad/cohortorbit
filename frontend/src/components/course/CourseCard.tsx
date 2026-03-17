"use client";

import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Course } from "@/lib/types/course.types";

interface CourseCardProps {
  course: Course;
  isEnrolled?: boolean;
  sticky?: boolean;
}

export default function CourseCard({
  course,
  isEnrolled,
  sticky = false,
}: CourseCardProps) {
  const router = useRouter();

  const handleClick = () => {
    router.push(
      isEnrolled
        ? `/learn/courses/${course.slug}`
        : `/learn/catalog/${course.slug}`,
    );
  };

  return (
    <Card className={sticky ? "lg:sticky lg:top-24" : ""}>
      <CardContent className="p-6 space-y-5">
        <div className="relative aspect-video w-full rounded-md overflow-hidden">
          <Image
            src={course.thumbnailUrl || "/images/thumbnail_placeholder.jpeg"}
            alt={course.title}
            fill
            className="object-cover"
          />
        </div>

        <h3 className="text-base font-semibold line-clamp-2">{course.title}</h3>

        <p className="text-sm text-muted-foreground line-clamp-2">
          {course.description}
        </p>

        {!isEnrolled && (
          <div className="text-2xl md:text-3xl font-bold">₹{course.price}</div>
        )}

        <Button size="lg" className="w-full" onClick={handleClick}>
          {isEnrolled ? "Start Course" : "Enroll"}
        </Button>
      </CardContent>
    </Card>
  );
}
