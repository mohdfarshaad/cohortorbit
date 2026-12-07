"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarPlus, Radio, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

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
import useLiveSessions from "@/hooks/useLiveSessions";
import { CreateLiveSessionDTO } from "@/lib/schemas/liveSession.schema";
import { LiveSessionPlatform } from "@/lib/types/liveSession.types";

const emptyForm = {
  title: "",
  description: "",
  platform: "GOOGLE_MEET" as LiveSessionPlatform,
  joinUrl: "",
  startsAt: "",
  endsAt: "",
  target: "",
};

const platformLabel: Record<LiveSessionPlatform, string> = {
  YOUTUBE_LIVE: "YouTube Live",
  TWITCH: "Twitch",
  GOOGLE_MEET: "Google Meet",
};

export default function StudioLiveSessionsPage() {
  const {
    sessions,
    loading,
    error,
    fetchInstructorSessions,
    createSession,
    deleteSession,
  } = useLiveSessions();
  const { courses, fetchInstructorCourses } = useCourses();
  const { cohorts, fetchInstructorCohorts } = useCohorts();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    void fetchInstructorSessions();
    void fetchInstructorCourses();
    void fetchInstructorCohorts();
  }, [fetchInstructorSessions, fetchInstructorCourses, fetchInstructorCohorts]);

  const targets = useMemo(
    () => [
      ...courses.map((course) => ({
        value: `course:${course.id}`,
        label: `Course · ${course.title}`,
      })),
      ...cohorts.map((cohort) => ({
        value: `cohort:${cohort.id}`,
        label: `Cohort · ${cohort.name}`,
      })),
    ],
    [courses, cohorts],
  );

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!form.title || !form.joinUrl || !form.startsAt || !form.target) {
      toast.error("Title, join link, start time, and course/cohort are required");
      return;
    }

    const [kind, id] = form.target.split(":");
    const payload: CreateLiveSessionDTO = {
      title: form.title,
      description: form.description || undefined,
      platform: form.platform,
      joinUrl: form.joinUrl,
      startsAt: new Date(form.startsAt).toISOString(),
      endsAt: form.endsAt
        ? new Date(form.endsAt).toISOString()
        : undefined,
      courseId: kind === "course" ? id : undefined,
      cohortId: kind === "cohort" ? id : undefined,
    };

    setSaving(true);
    const result = await createSession(payload);
    setSaving(false);

    if (!result) {
      toast.error("Live session could not be scheduled");
      return;
    }

    toast.success("Live session scheduled");
    setForm(emptyForm);
    setOpen(false);
  };

  const handleDelete = async (sessionId: string) => {
    const removed = await deleteSession(sessionId);
    if (removed) toast.success("Live session deleted");
    else toast.error("Could not delete live session");
  };

  return (
    <div className="container mx-auto max-w-6xl space-y-6 px-4 py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Live sessions</h1>
          <p className="mt-2 text-muted-foreground">
            Schedule YouTube Live, Twitch, or Google Meet sessions for your
            courses and cohorts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/studio/cohorts">Cohorts</Link>
          </Button>
          <Button onClick={() => setOpen(true)}>
            <CalendarPlus className="mr-2 size-4" />
            Schedule session
          </Button>
        </div>
      </header>

      {error && (
        <Card>
          <CardContent className="p-4 text-sm text-destructive">
            {error}
          </CardContent>
        </Card>
      )}

      {loading && sessions.length === 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-48 rounded-xl" />
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <Radio className="size-9 text-muted-foreground" />
            <h2 className="text-lg font-semibold">No live sessions yet</h2>
            <p className="max-w-md text-sm text-muted-foreground">
              Schedule a session to bring your students together in real time.
            </p>
            <Button onClick={() => setOpen(true)}>
              <CalendarPlus className="mr-2 size-4" />
              Schedule your first session
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {sessions.map((session) => {
            const startsAt = new Date(session.startsAt);
            const isUpcoming = startsAt.getTime() >= Date.now();

            return (
              <Card key={session.id}>
                <CardHeader className="flex flex-row items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-lg">{session.title}</CardTitle>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {session.cohort?.name || session.course?.title}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => void handleDelete(session.id)}
                    aria-label="Delete session"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-muted px-2.5 py-1">
                      {platformLabel[session.platform]}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 ${
                        isUpcoming
                          ? "bg-primary/10 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {isUpcoming ? "Upcoming" : "Past"}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {startsAt.toLocaleString()}
                    {session.endsAt
                      ? ` - ${new Date(session.endsAt).toLocaleTimeString()}`
                      : ""}
                  </p>
                  {session.description && (
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {session.description}
                    </p>
                  )}
                  <Button asChild variant="outline" className="w-full">
                    <a
                      href={session.joinUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open join link
                    </a>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>Schedule a live session</DialogTitle>
              <DialogDescription>
                Share a YouTube Live, Twitch, or Google Meet link with your
                students.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Course or cohort</Label>
                <Select
                  value={form.target}
                  onValueChange={(value) =>
                    setForm((prev) => ({ ...prev, target: value }))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select where this session belongs" />
                  </SelectTrigger>
                  <SelectContent>
                    {targets.map((target) => (
                      <SelectItem key={target.value} value={target.value}>
                        {target.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="session-title">Title</Label>
                <Input
                  id="session-title"
                  value={form.title}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, title: event.target.value }))
                  }
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="session-description">Description</Label>
                <Textarea
                  id="session-description"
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
                  <Label>Platform</Label>
                  <Select
                    value={form.platform}
                    onValueChange={(value) =>
                      setForm((prev) => ({
                        ...prev,
                        platform: value as LiveSessionPlatform,
                      }))
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GOOGLE_MEET">Google Meet</SelectItem>
                      <SelectItem value="YOUTUBE_LIVE">YouTube Live</SelectItem>
                      <SelectItem value="TWITCH">Twitch</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="session-join-url">Join link</Label>
                  <Input
                    id="session-join-url"
                    type="url"
                    value={form.joinUrl}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        joinUrl: event.target.value,
                      }))
                    }
                    placeholder="https://meet.google.com/..."
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="session-start">Starts at</Label>
                  <Input
                    id="session-start"
                    type="datetime-local"
                    value={form.startsAt}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        startsAt: event.target.value,
                      }))
                    }
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="session-end">Ends at</Label>
                  <Input
                    id="session-end"
                    type="datetime-local"
                    value={form.endsAt}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        endsAt: event.target.value,
                      }))
                    }
                  />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button type="submit" disabled={saving}>
                {saving ? "Scheduling..." : "Schedule session"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
