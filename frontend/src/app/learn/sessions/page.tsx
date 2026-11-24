"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  LogIn,
  Radio,
  Sparkles,
  Users,
} from "lucide-react";

import { LiveSessionCard } from "@/components/live/LiveSessionCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import useLiveSessions from "@/hooks/useLiveSessions";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";

export default function StudentLiveSessionsPage() {
  const { user, loading: authLoading } = useAuth();
  const { sessions, loading, error, fetchUpcoming } = useLiveSessions();

  const isStudent = user?.role === Role.STUDENT;

  useEffect(() => {
    if (authLoading || !isStudent) return;
    void fetchUpcoming();
  }, [authLoading, isStudent, fetchUpcoming]);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 md:py-12">
        <Skeleton className="h-24 rounded-2xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-52 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Card className="overflow-hidden">
          <CardContent className="space-y-6 p-8 text-center sm:p-12">
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Radio className="size-6" />
            </span>
            <div className="space-y-2">
              <h1 className="text-3xl font-semibold tracking-tight">
                Live sessions, in one calendar
              </h1>
              <p className="mx-auto max-w-md text-muted-foreground">
                Sign in to see every workshop, Q&amp;A, and streamed session
                from the creators you learn with.
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild size="lg">
                <Link href="/login?next=%2Flearn%2Fsessions">
                  <LogIn className="mr-2 size-4" />
                  Sign in
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/learn/cohorts">
                  Browse cohorts
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
            </div>

            <div className="grid gap-3 border-t pt-6 text-left sm:grid-cols-3">
              <Benefit
                icon={<CalendarDays className="size-4" />}
                title="Scheduled"
                description="Sessions are published ahead of time."
              />
              <Benefit
                icon={<Users className="size-4" />}
                title="With your cohort"
                description="Learn alongside the same group."
              />
              <Benefit
                icon={<Sparkles className="size-4" />}
                title="Ask directly"
                description="Bring questions to the instructor."
              />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isStudent) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Card>
          <CardContent className="space-y-4 p-8 text-center">
            <CalendarDays className="mx-auto size-9 text-muted-foreground" />
            <h1 className="text-2xl font-semibold">Live sessions live in Studio</h1>
            <p className="text-sm text-muted-foreground">
              Instructor and admin schedules are managed from their own
              workspaces.
            </p>
            <Button asChild>
              <Link href={user.role === Role.INSTRUCTOR ? "/studio/sessions" : "/admin"}>
                Open {user.role === Role.INSTRUCTOR ? "Studio" : "Admin"}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 md:py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">Live learning</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
            Upcoming sessions
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Join live workshops, Q&amp;As, and streamed sessions from creators
            you&apos;re learning with.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/learn/cohorts">
            <Users className="mr-2 size-4" />
            My cohorts
          </Link>
        </Button>
      </header>

      {error && (
        <Card>
          <CardContent className="p-4 text-sm text-destructive">
            {error}
          </CardContent>
        </Card>
      )}

      {loading && sessions.length === 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-52 rounded-xl" />
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <Radio className="size-9 text-muted-foreground" />
            <h2 className="text-lg font-semibold">No sessions scheduled</h2>
            <p className="max-w-md text-sm text-muted-foreground">
              When a creator you learn from schedules a live session, it will
              appear here.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild variant="outline">
                <Link href="/learn/cohorts">
                  <Users className="mr-2 size-4" />
                  Browse cohorts
                </Link>
              </Button>
              <Button asChild variant="ghost">
                <Link href="/learn/catalog">Explore courses</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sessions.map((session) => (
            <LiveSessionCard key={session.id} session={session} />
          ))}
        </div>
      )}
    </div>
  );
}

function Benefit({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="space-y-1">
      <p className="flex items-center gap-2 text-sm font-medium">
        <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary">
          {icon}
        </span>
        {title}
      </p>
      <p className="text-xs text-muted-foreground">{description}</p>
    </div>
  );
}
