"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogFooter,
  DialogHeader,
} from "@/components/ui/dialog";
import { Label } from "@radix-ui/react-label";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Lesson } from "@/lib/types/lesson.types";
import { CreateLessonDTO } from "@/lib/schemas/lesson.schema";

interface LessonCreateEditDialogProps {
  open: boolean;
  mode: "create" | "edit";
  lesson?: Lesson;
  defaultOrder?: number;
  existingOrders?: number[];
  isSubmitting?: boolean;
  onSubmit: (data: CreateLessonDTO) => Promise<void>;
  onOpenChange: (open: boolean) => void;
}

function LessonCreateEditDialog({
  open,
  mode,
  lesson,
  defaultOrder,
  existingOrders,
  isSubmitting = false,
  onSubmit,
  onOpenChange,
}: LessonCreateEditDialogProps) {
  const initialData = React.useMemo(
    () => ({
      title: lesson?.title ?? "",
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

    await onSubmit({
      title: formData.title,
      order: formData.order,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {mode === "create" ? "Add Lesson" : "Edit Lesson"}
            </DialogTitle>
            <DialogDescription>
              Enter lesson details and upload the video.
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
