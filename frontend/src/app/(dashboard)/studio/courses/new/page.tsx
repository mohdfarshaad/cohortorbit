"use client";

import { CourseForm } from "@/components/course/CourseForm";
import useCourses from "@/hooks/useCourses";
import { CreateCourseDTO } from "@/lib/schemas/course.schema";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function CreateCoursePage() {
  const router = useRouter();
  const { createCourse } = useCourses();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: CreateCourseDTO) => {
    setIsSubmitting(true);
    try {
      const courseData: CreateCourseDTO = {
        title: data.title,
        description: data.description,
        slug: data.slug,
        price: data.price,
      };

      const newCourse = await createCourse(courseData);

      if (newCourse && newCourse.id) {
        toast.success("Course created successfully!");
        router.push("/instructor/courses");
      } else {
        toast.error("Failed to create course.");
      }
    } catch (err) {
      console.error("Create error:", err);
      toast.error(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push("/instructor/courses");
  };

  return (
    <div className="py-10">
      <CourseForm
        mode="create"
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        onCancel={handleCancel}
      />
    </div>
  );
}
