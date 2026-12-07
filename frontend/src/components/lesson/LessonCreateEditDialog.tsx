"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogFooter,
  DialogHeader,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Lesson, LessonType } from "@/lib/types/lesson.types";
import { Module } from "@/lib/types/module.types";
import { CreateLessonDTO } from "@/lib/schemas/lesson.schema";

interface LessonCreateEditDialogProps {
  open: boolean;
  mode: "create" | "edit";
  lesson?: Lesson;
  defaultOrder?: number;
  existingOrders?: number[];
  modules?: Module[];
  isSubmitting?: boolean;
  onSubmit: (data: CreateLessonDTO) => Promise<void>;
  onOpenChange: (open: boolean) => void;
}

const lessonTypes: { value: LessonType; label: string }[] = [
  { value: "VIDEO", label: "Video" },
  { value: "YOUTUBE", label: "YouTube" },
  { value: "TWITCH", label: "Twitch" },
  { value: "TEXT", label: "Text lesson" },
  { value: "ARTICLE", label: "Article" },
  { value: "PDF", label: "PDF" },
  { value: "FILE", label: "File" },
  { value: "RESOURCE", label: "Resource link" },
];

const REQUIRED_URL_TYPES: LessonType[] = ["YOUTUBE", "TWITCH"];
const VIDEO_URL_TYPES: LessonType[] = ["VIDEO", "YOUTUBE", "TWITCH"];

function LessonCreateEditDialog({
  open,
  mode,
  lesson,
  defaultOrder,
  existingOrders,
  modules = [],
  isSubmitting = false,
  onSubmit,
  onOpenChange,
}: LessonCreateEditDialogProps) {
  const initialData = React.useMemo(
    () => ({
      title: lesson?.title ?? "",
      description: lesson?.description ?? "",
      type: (lesson?.type ?? "VIDEO") as LessonType,
      content: lesson?.content ?? "",
      videoUrl: lesson?.videoUrl ?? "",
      resourceUrl: lesson?.resourceUrl ?? "",
      resourceName: lesson?.resourceName ?? "",
      duration: lesson?.duration ?? "",
      moduleId: lesson?.moduleId ?? "",
      order: lesson?.order ?? defaultOrder ?? 1,
    }),
    [lesson, defaultOrder],
  );

  const [formData, setFormData] = useState(initialData);

  useEffect(() => {
    setFormData(initialData);
  }, [initialData]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: name === "order" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error("Lesson title is required");
      return;
    }

    if (mode === "create" && existingOrders?.includes(formData.order)) {
      toast.error("Lesson order already exists");
      return;
    }

    if (
      mode === "edit" &&
      existingOrders?.includes(formData.order) &&
      formData.order !== lesson?.order
    ) {
      toast.error("This order number is already assigned to another lesson.");
      return;
    }

    if (
      REQUIRED_URL_TYPES.includes(formData.type) &&
      !formData.videoUrl.trim()
    ) {
      toast.error("Add a video or stream URL for this lesson type");
      return;
    }

    await onSubmit({
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      type: formData.type,
      content: formData.content.trim() || undefined,
      videoUrl: formData.videoUrl.trim() || null,
      resourceUrl: formData.resourceUrl.trim() || null,
      resourceName: formData.resourceName.trim() || null,
      duration: formData.duration.trim() || null,
      moduleId: formData.moduleId || null,
      order: formData.order,
    });
  };

  const needsUrl = VIDEO_URL_TYPES.includes(formData.type);
  const needsContent = ["TEXT", "ARTICLE"].includes(formData.type);
  const needsResource = ["PDF", "FILE", "RESOURCE"].includes(formData.type);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {mode === "create" ? "Add Lesson" : "Edit Lesson"}
            </DialogTitle>
            <DialogDescription>
              Choose the lesson type and add its content or link.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Lesson Title</Label>
              <Input
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label>Lesson Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      type: value as LessonType,
                    }))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {lessonTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label>Module</Label>
                <Select
                  value={formData.moduleId || "none"}
                  onValueChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      moduleId: value === "none" ? "" : value,
                    }))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="No module" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No module</SelectItem>
                    {modules.map((module) => (
                      <SelectItem key={module.id} value={module.id}>
                        {module.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-2">
              <Label>Description</Label>
              <Textarea
                name="description"
                value={formData.description ?? ""}
                onChange={handleChange}
                rows={2}
                placeholder="A short summary of this lesson"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label>Lesson Order</Label>
                <Input
                  type="number"
                  name="order"
                  value={formData.order}
                  min={1}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label>Duration</Label>
                <Input
                  name="duration"
                  value={formData.duration ?? ""}
                  onChange={handleChange}
                  placeholder="e.g. 12 min"
                />
              </div>
            </div>

            {needsUrl && (
              <div className="grid gap-2">
                <Label>
                  {formData.type === "VIDEO"
                    ? "Video URL"
                    : formData.type === "YOUTUBE"
                      ? "YouTube URL"
                      : "Twitch URL"}
                </Label>
                <Input
                  name="videoUrl"
                  type="url"
                  value={formData.videoUrl ?? ""}
                  onChange={handleChange}
                  placeholder={
                    formData.type === "YOUTUBE"
                      ? "https://www.youtube.com/watch?v=..."
                      : formData.type === "TWITCH"
                        ? "https://www.twitch.tv/your-channel"
                        : "https://.../video.mp4"
                  }
                />
              </div>
            )}

            {needsContent && (
              <div className="grid gap-2">
                <Label>
                  {formData.type === "ARTICLE" ? "Article content" : "Content"}
                </Label>
                <Textarea
                  name="content"
                  value={formData.content ?? ""}
                  onChange={handleChange}
                  rows={6}
                  placeholder="Write the lesson content learners will read."
                />
              </div>
            )}

            {needsResource && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label>Resource URL</Label>
                  <Input
                    name="resourceUrl"
                    type="url"
                    value={formData.resourceUrl ?? ""}
                    onChange={handleChange}
                    placeholder="https://.../resource.pdf"
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Resource name</Label>
                  <Input
                    name="resourceName"
                    value={formData.resourceName ?? ""}
                    onChange={handleChange}
                    placeholder="Workbook"
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default LessonCreateEditDialog;
