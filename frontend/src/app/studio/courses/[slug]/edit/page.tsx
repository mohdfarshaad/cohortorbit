"use client";

import { CourseForm } from "@/components/course/CourseForm";
import { CourseFormSkeleton } from "@/components/course/CourseFormSkelton";
import useCourses from "@/hooks/useCourses";
import { UpdateCourseDTO } from "@/lib/schemas/course.schema";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

function CourseEditPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const router = useRouter();

  const {
    course,
    loading: courseLoading,
    fetchInstructorCourseBySlug,
    fetchCourseById,
    updateCourse,
    uploadCourseThumbnail,
  } = useCourses();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const id = course?.id;

  // Fetch course
  useEffect(() => {
    if (slug) {
      fetchInstructorCourseBySlug(slug);
    }
  }, [slug, fetchInstructorCourseBySlug]);

  // Update course
  const handleOnSubmit = async (data: UpdateCourseDTO) => {
    if (!id) return;

    try {
      setIsSubmitting(true);

      const updatedCourse = await updateCourse(id, data);

      if (!updatedCourse) {
        toast.error("Failed to update course");
        return;
      }

      toast.success("Course updated successfully");
      router.push(`/studio/courses/${updatedCourse.slug}`);
    } catch {
      toast.error("Failed to update course");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Upload thumbnail
  const handleThumbnailUpload = async (file: File) => {
    if (!id) throw new Error("Course ID missing");

    const formData = new FormData();
    formData.append("thumbnail", file);

    const uploadResult = await uploadCourseThumbnail(id, formData);

    if (!uploadResult) {
      throw new Error("Upload failed");
    }

    await fetchCourseById(id);
    return uploadResult;
  };

  const handleOnCancel = () => {
    if (!id) return;
    router.push(`/studio/courses/${slug}`);
  };

  if (courseLoading) {
    return <CourseFormSkeleton />;
  }


  if (!course) {
    return <div className="p-6">Course not found.</div>;
  }

  return (
    <CourseForm
      course={course}
      mode="edit"
      isSubmitting={isSubmitting}
      onSubmit={handleOnSubmit}
      onUploadThumbnail={handleThumbnailUpload}
      onCancel={handleOnCancel}
    />
  );
}

export default CourseEditPage;
