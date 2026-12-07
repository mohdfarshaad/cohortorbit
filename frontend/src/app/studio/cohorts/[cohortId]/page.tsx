"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, CalendarDays, Trash2, Users } from "lucide-react";
import { toast } from "sonner";

import { LiveSessionCard } from "@/components/live/LiveSessionCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import useCohorts from "@/hooks/useCohorts";
import useLiveSessions from "@/hooks/useLiveSessions";

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function StudioCohortDetailPage() {
  const { cohortId } = useParams<{ cohortId: string }>();
  const { cohort, loading, fetchCohort, removeMember } = useCohorts();
  const { sessions, fetchByCohort } = useLiveSessions();

  useEffect(() => {
    if (!cohortId) return;
    void fetchCohort(cohortId);
    void fetchByCohort(cohortId);
  }, [cohortId, fetchCohort, fetchByCohort]);

  const handleRemove = async (userId: string) => {
    if (!cohortId) return;
    const removed = await removeMember(cohortId, userId);
    if (removed) toast.success("Student removed from cohort");
    else toast.error("Could not remove student");
  };

  if (loading && !cohort) {
    return (
      <div className="container mx-auto max-w-5xl space-y-5 px-4 py-8">
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (!cohort) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-16 text-center">
        <Card>
          <CardContent className="space-y-4 py-12">
            <h1 className="text-xl font-semibold">Cohort not found</h1>
            <Button asChild variant="outline">
              <Link href="/studio/cohorts">
                <ArrowLeft className="mr-2 size-4" />
                All cohorts
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl space-y-6 px-4 py-8">
      <Button asChild variant="ghost" size="sm" className="-ml-3">
        <Link href="/studio/cohorts">
          <ArrowLeft className="mr-2 size-4" />
          All cohorts
        </Link>
      </Button>

      <Card>
        {cohort.imageUrl && (
          <div className="relative aspect-[3/1] overflow-hidden rounded-t-xl">
            <Image
              src={cohort.imageUrl}
              alt={`${cohort.name} cohort`}
              fill
              sizes="(max-width: 768px) 100vw, 75vw"
              className="object-cover"
            />
          </div>
        )}
        <CardContent className="space-y-3 p-6">
          <div>
            <p className="text-sm font-medium text-primary">Cohort</p>
            <h1 className="text-2xl font-semibold">{cohort.name}</h1>
            <Link
              href={`/studio/courses/${cohort.course.slug}`}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              {cohort.course.title}
            </Link>
          </div>

          {cohort.description && (
            <p className="whitespace-pre-line text-sm text-muted-foreground">
              {cohort.description}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="gap-1">
              <CalendarDays className="size-3" />
              {new Date(cohort.startDate).toLocaleDateString()} -{" "}
              {new Date(cohort.endDate).toLocaleDateString()}
            </Badge>
            <Badge variant="outline" className="gap-1">
              <Users className="size-3" />
              {cohort._count.members} students
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="size-4" />
              Students
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {!cohort.members || cohort.members.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No students have joined this cohort yet. Students can join from
                their course after enrolling.
              </p>
            ) : (
              cohort.members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-3 rounded-lg border p-3"
                >
                  <Avatar className="size-9">
                    <AvatarImage src={member.user.avatarUrl || undefined} />
                    <AvatarFallback>
                      {initials(member.user.fullName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {member.user.fullName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {member.user.email}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => void handleRemove(member.userId)}
                    aria-label="Remove student"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-base">Cohort sessions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {sessions.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No live sessions scheduled for this cohort.
              </p>
            ) : (
              sessions.map((session) => (
                <LiveSessionCard
                  key={session.id}
                  session={session}
                  showContext={false}
                  compact
                />
              ))
            )}
            <Button asChild variant="outline" className="w-full">
              <Link href="/studio/sessions">Schedule a session</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
