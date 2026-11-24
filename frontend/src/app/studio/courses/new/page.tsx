"use client";

import { CourseForm } from "@/components/course/CourseForm";
import useCourses from "@/hooks/useCourses";
import { CreateCourseDTO } from "@/lib/schemas/course.schema";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function CreateCoursePage() {
  const router = useRouter();

  const { createCourse, uploadCourseThumbnail } = useCourses();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleThumbnailUpload = async (file: File): Promise<string> => {
    setPendingThumbnail(file);
    return URL.createObjectURL(file);
  };

  const [pendingThumbnail, setPendingThumbnail] = useState<File | null>(null);

  const handleSubmit = async (data: CreateCourseDTO) => {
    setIsSubmitting(true);

    try {
      const newCourse = await createCourse({
        title: data.title,
        description: data.description,
        slug: data.slug,
        price: data.price,
      });

      if (!newCourse?.id) {
        toast.error("Failed to create course.");
        return;
      }

      if (pendingThumbnail) {
        const formData = new FormData();
        formData.append("thumbnail", pendingThumbnail);

        const uploadResult = await uploadCourseThumbnail(
          newCourse.id,
          formData,
        );

        if (!uploadResult) {
          toast.error("Course created, but thumbnail upload failed.");
          router.push(`/studio/courses/${newCourse.slug}`);
          return;
        }
      }

      toast.success("Course created successfully!");
      router.push("/studio/courses");
    } catch (err) {
      console.error("Create error:", err);
      toast.error(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push("/studio/courses");
  };

  return (
    <div className="py-10">
      <CourseForm
        mode="create"
        onSubmit={handleSubmit}
        onUploadThumbnail={handleThumbnailUpload}
        isSubmitting={isSubmitting}
        onCancel={handleCancel}
      />
    </div>
  );
}
