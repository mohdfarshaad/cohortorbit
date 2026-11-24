"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Module } from "@/lib/types/module.types";

export interface ModuleFormValues {
  title: string;
  description?: string;
  order: number;
}

interface ModuleCreateEditDialogProps {
  open: boolean;
  mode: "create" | "edit";
  module?: Module | null;
  defaultOrder?: number;
  isSubmitting?: boolean;
  onSubmit: (values: ModuleFormValues) => Promise<void>;
  onOpenChange: (open: boolean) => void;
}

export function ModuleCreateEditDialog({
  open,
  mode,
  module,
  defaultOrder,
  isSubmitting = false,
  onSubmit,
  onOpenChange,
}: ModuleCreateEditDialogProps) {
  const initial = {
    title: module?.title ?? "",
    description: module?.description ?? "",
    order: module?.order ?? defaultOrder ?? 1,
  };

  const [form, setForm] = useState(initial);

  useEffect(() => {
    setForm(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [module, defaultOrder, open]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!form.title.trim()) {
      toast.error("Module title is required");
      return;
    }

    await onSubmit({
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      order: form.order,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {mode === "create" ? "Add module" : "Edit module"}
            </DialogTitle>
            <DialogDescription>
              Group lessons into a module so learners can follow a clear path.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="module-title">Title</Label>
              <Input
                id="module-title"
                value={form.title}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, title: event.target.value }))
                }
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="module-description">Description</Label>
              <Textarea
                id="module-description"
                value={form.description}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    description: event.target.value,
                  }))
                }
                rows={3}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="module-order">Position</Label>
              <Input
                id="module-order"
                type="number"
                min={1}
                value={form.order}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    order: Number(event.target.value),
                  }))
                }
                required
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save module"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
