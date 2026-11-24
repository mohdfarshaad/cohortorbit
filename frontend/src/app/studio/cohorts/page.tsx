"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, Plus, Trash2, Users } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import useCohorts from "@/hooks/useCohorts";
import useCourses from "@/hooks/useCourses";
import { CreateCohortDTO } from "@/lib/schemas/cohort.schema";

const emptyForm = {
  courseId: "",
  name: "",
  description: "",
  startDate: "",
  endDate: "",
};

export default function StudioCohortsPage() {
  const { cohorts, loading, error, fetchInstructorCohorts, createCohort, deleteCohort } =
    useCohorts();
  const { courses, fetchInstructorCourses } = useCourses();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    void fetchInstructorCohorts();
    void fetchInstructorCourses();
  }, [fetchInstructorCohorts, fetchInstructorCourses]);

  const courseOptions = useMemo(
    () => courses.map((course) => ({ id: course.id, title: course.title })),
    [courses],
  );

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!form.courseId || !form.name || !form.startDate || !form.endDate) {
      toast.error("Course, name, and dates are required");
      return;
    }

    setSaving(true);
    const payload: CreateCohortDTO = {
      courseId: form.courseId,
      name: form.name,
      description: form.description || undefined,
      startDate: new Date(form.startDate).toISOString(),
      endDate: new Date(form.endDate).toISOString(),
    };
    const result = await createCohort(payload);
    setSaving(false);

    if (!result) {
      toast.error("Cohort could not be created");
      return;
    }

    toast.success("Cohort created");
    setForm(emptyForm);
    setOpen(false);
  };

  const handleDelete = async (cohortId: string) => {
    const removed = await deleteCohort(cohortId);
    if (removed) toast.success("Cohort deleted");
    else toast.error("Cohort could not be deleted");
  };

  return (
    <div className="container mx-auto max-w-6xl space-y-6 px-4 py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cohorts</h1>
          <p className="mt-2 text-muted-foreground">
            Create time-bound learning groups and manage their students.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="mr-2 size-4" />
          New cohort
        </Button>
      </header>

      {error && (
        <Card>
          <CardContent className="p-4 text-sm text-destructive">
            {error}
          </CardContent>
        </Card>
      )}

      {loading && cohorts.length === 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-52 rounded-xl" />
          ))}
        </div>
      ) : cohorts.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <Users className="size-9 text-muted-foreground" />
            <h2 className="text-lg font-semibold">No cohorts yet</h2>
            <p className="max-w-md text-sm text-muted-foreground">
              Create a cohort for one of your courses to give students a shared
              start and end date, a student list, and live sessions.
            </p>
            <Button onClick={() => setOpen(true)}>
              <Plus className="mr-2 size-4" />
              Create your first cohort
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {cohorts.map((cohort) => (
            <Card key={cohort.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-lg">{cohort.name}</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {cohort.course.title}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => void handleDelete(cohort.id)}
                  aria-label="Delete cohort"
                >
                  <Trash2 className="size-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {cohort.description && (
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {cohort.description}
                  </p>
                )}
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1">
                    <CalendarDays className="size-3.5" />
                    {new Date(cohort.startDate).toLocaleDateString()} -{" "}
                    {new Date(cohort.endDate).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1">
                    <Users className="size-3.5" />
                    {cohort._count.members} students
                  </span>
                </div>
                <Button asChild variant="outline" className="w-full">
                  <Link href={`/studio/cohorts/${cohort.id}`}>
                    Manage cohort
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>Create cohort</DialogTitle>
              <DialogDescription>
                Cohorts give a group of students a shared learning window.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Course</Label>
                <Select
                  value={form.courseId}
                  onValueChange={(value) =>
                    setForm((prev) => ({ ...prev, courseId: value }))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a course" />
                  </SelectTrigger>
                  <SelectContent>
                    {courseOptions.map((course) => (
                      <SelectItem key={course.id} value={course.id}>
                        {course.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="cohort-name">Cohort name</Label>
                <Input
                  id="cohort-name"
                  value={form.name}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, name: event.target.value }))
                  }
                  placeholder="Backend Engineering Cohort"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="cohort-description">Description</Label>
                <Textarea
                  id="cohort-description"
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

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="cohort-start">Start date</Label>
                  <Input
                    id="cohort-start"
                    type="date"
                    value={form.startDate}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        startDate: event.target.value,
                      }))
                    }
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="cohort-end">End date</Label>
                  <Input
                    id="cohort-end"
                    type="date"
                    value={form.endDate}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        endDate: event.target.value,
                      }))
                    }
                    required
                  />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button type="submit" disabled={saving}>
                {saving ? "Creating..." : "Create cohort"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
