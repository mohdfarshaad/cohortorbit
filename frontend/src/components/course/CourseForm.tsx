"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import React, { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { Upload, ImageIcon } from "lucide-react";
import Image from "next/image";
import { Course } from "@/lib/types/course.types";
import { CreateCourseDTO } from "@/lib/schemas/course.schema";

interface CourseFormProps {
  course?: Course | null;
  mode: "create" | "edit";
  onSubmit: (data: CreateCourseDTO) => Promise<void>;
  onUploadThumbnail?: (file: File) => Promise<string>;
  isSubmitting: boolean;
  onCancel?: () => void;
}

export function CourseForm({
  course,
  mode,
  onSubmit,
  onUploadThumbnail,
  isSubmitting,
  onCancel,
}: CourseFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    description: "",
    price: "",
    thumbnailUrl: "",
    instructorId: "",
  });

  useEffect(() => {
    if (course) {
      setFormData({
        title: course.title || "",
        slug: generateSlug(course.title),
        description: course.description || "",
        price: String(course.price || ""),
        thumbnailUrl: course.thumbnailUrl || "",
        instructorId: course.instructorId || "",
      });
    }
  }, [course]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "title" && { slug: generateSlug(value) }),
    }));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid image file.");
      return;
    }

    if (!onUploadThumbnail) {
      toast.error("Upload handler not provided.");
      return;
    }

    try {
      setIsUploading(true);
      const uploadedUrl = await onUploadThumbnail(file);
      setFormData((prev) => ({
        ...prev,
        thumbnailUrl: uploadedUrl,
      }));
      toast.success("Thumbnail uploaded successfully.");
    } catch (error) {
      console.log(error);

      toast.error("Failed to upload thumbnail.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error("Course title is required.");
      return;
    }

    if (Number(formData.price) < 0) {
      toast.error("Please enter a valid price.");
      return;
    }

    const payload: CreateCourseDTO = {
      ...formData,
      price: Number(formData.price),
    };

    await onSubmit(payload);
  };

  return (
    <div className="w-full px-6 py-8">
      <div className="w-full bg-card rounded-xl border shadow-sm p-8">
        <h1 className="text-2xl font-bold mb-10">
          {mode === "edit" ? "Edit Course" : "Create New Course"}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-8 w-full">
          <div className="space-y-4">
            <FieldLabel>Course Thumbnail</FieldLabel>

            <div className="relative w-full max-w-md h-56 border rounded-xl overflow-hidden bg-muted">
              {formData.thumbnailUrl ? (
                <Image
                  src={formData.thumbnailUrl}
                  alt="Thumbnail"
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <ImageIcon className="w-8 h-8 text-muted-foreground" />
                </div>
              )}
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/*"
            />

            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
            >
              <Upload className="w-4 h-4 mr-2" />
              {isUploading ? "Uploading..." : "Upload Thumbnail"}
            </Button>
          </div>

          {/* Title */}
          <Field>
            <FieldLabel>Course Title</FieldLabel>
            <Input
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </Field>

          {/* Slug */}
          <Field>
            <FieldLabel>Slug</FieldLabel>
            <Input
              name="slug"
              value={formData.slug}
              onChange={handleChange}
              readOnly
            />
          </Field>

          {/* Price */}
          <Field>
            <FieldLabel>Price</FieldLabel>
            <Input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              required
            />
          </Field>

          {/* Description */}
          <Field>
            <FieldLabel>Description</FieldLabel>
            <Textarea
              name="description"
              rows={5}
              value={formData.description}
              onChange={handleChange}
            />
          </Field>

          {/* <Field>
            <div className="flex items-center gap-2">
              <PublishSwitch
                initialPublish={course?.isPublished}
                handleToggle={}
              />
              <FieldLabel htmlFor="publish-toggle" className="cursor-pointer">
                Publish Course
              </FieldLabel>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Published courses are visible to students
            </p>
          </Field> */}

          {/* Actions */}
          <div className="flex gap-3 pt-6 border-t">
            <Button type="submit" disabled={isSubmitting}>
              {mode === "edit" ? "Save Changes" : "Create Course"}
            </Button>

            {onCancel && (
              <Button type="button" variant="ghost" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

function generateSlug(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
