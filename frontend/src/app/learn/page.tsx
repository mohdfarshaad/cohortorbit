"use client";

import { useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Compass,
  GraduationCap,
  MessageCircle,
  PlayCircle,
  Search,
  Sparkles,
  Users,
} from "lucide-react";

import { CohortProductCard } from "@/components/cohort/CohortProductCard";
import { LearnCourseCard } from "@/components/learn/LearnCourseCard";
import LearnPageSkeleton from "@/components/learn/LearnPageSkelton";
import { LiveSessionCard } from "@/components/live/LiveSessionCard";
import { OnboardingChecklist } from "@/components/onboarding/OnboardingChecklist";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import useCohorts from "@/hooks/useCohorts";
import useCommunity from "@/hooks/useCommunity";
import useCourses from "@/hooks/useCourses";
import useEnrollment from "@/hooks/useEnrollment";
import useLiveSessions from "@/hooks/useLiveSessions";
import useProgress from "@/hooks/useProgress";
import type { OnboardingStep } from "@/lib/types/onboarding.types";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";

interface MetricProps {
  label: string;
  value: string;
  icon: React.ReactNode;
}

function Metric({ label, value, icon }: MetricProps) {
  return (
    <div className="rounded-2xl border bg-background/80 p-4 backdrop-blur">
      <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
        {icon}
      </span>
      <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

export default function LearnHomePage() {
  const { user, loading: authLoading } = useAuth();
  const { courses, course, loading, error, fetchCourseById, fetchAllCourses } =
    useCourses();
  const { enrolledCourseIds, getStudentCourses } = useEnrollment();
  const { continueCourseId, progress, fetchProgress, fetchContinueCourse } =
    useProgress();
  const { sessions, fetchUpcoming } = useLiveSessions();
  const { feed, fetchFeed } = useCommunity();
  const { discoverCohorts, memberships, fetchDiscoverCohorts, fetchMyCohorts } =
    useCohorts();

  const isStudent = user?.role === Role.STUDENT;

  useEffect(() => {
    void fetchAllCourses();
    void fetchDiscoverCohorts();
  }, [fetchAllCourses, fetchDiscoverCohorts]);

  useEffect(() => {
    if (authLoading || !isStudent) return;

    void getStudentCourses();
    void fetchContinueCourse();
    void fetchUpcoming();
    void fetchFeed();
    void fetchMyCohorts();
  }, [
    authLoading,
    isStudent,
    getStudentCourses,
    fetchContinueCourse,
    fetchUpcoming,
    fetchFeed,
    fetchMyCohorts,
  ]);

  useEffect(() => {
    if (!isStudent || !continueCourseId) return;

    void fetchCourseById(continueCourseId);
    void fetchProgress(continueCourseId);
  }, [isStudent, continueCourseId, fetchCourseById, fetchProgress]);

  const firstName = user?.fullName?.trim().split(/\s+/)[0];

  const continueCourse =
    isStudent && course?.id === continueCourseId ? course : null;
  const featuredCourses = courses.slice(0, 4);
  const upcomingSessions = sessions.slice(0, 3);
  const communityUpdates = feed.slice(0, 3);
  const featuredCohorts = discoverCohorts.slice(0, 3);

  const myCohortIds = useMemo(
    () => new Set(memberships.map((membership) => membership.cohortId)),
    [memberships],
  );

  const cohortLearners = useMemo(
    () =>
      discoverCohorts.reduce(
        (total, cohort) => total + cohort._count.members,
        0,
      ),
    [discoverCohorts],
  );

  const onboardingSteps: OnboardingStep[] = [
    {
      id: "pick-course",
      title: "Pick your first course",
      description:
        "Browse the catalogue and enrol in something you want to build.",
      href: "/learn/catalog",
      actionLabel: "Browse",
      completed: enrolledCourseIds.length > 0,
      icon: BookOpen,
    },
    {
      id: "start-lesson",
      title: "Start your first lesson",
      description:
        "Open the course player and complete one lesson to set momentum.",
      href: continueCourse
        ? `/learn/courses/${continueCourse.slug}/lessons`
        : "/learn/courses",
      actionLabel: "Open",
      completed: Boolean(continueCourse && (progress?.percentage ?? 0) > 0),
      icon: PlayCircle,
    },
    {
      id: "join-cohort",
      title: "Join a cohort",
      description:
        "Learn with a small group and a schedule that keeps you moving.",
      href: "/learn/cohorts",
      actionLabel: "Find a cohort",
      completed: memberships.length > 0,
      icon: Users,
    },
    {
      id: "live-session",
      title: "Plan a live session",
      description: "Put the next workshop or Q&A on your calendar.",
      href: "/learn/sessions",
      actionLabel: "View sessions",
      completed: sessions.length > 0,
      icon: CalendarDays,
    },
  ];

  if (loading && courses.length === 0) {
    return <LearnPageSkeleton />;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 md:space-y-16 md:py-12">
      {/* Onboarding Section */}
      {!isStudent && (
        <section className="relative overflow-hidden rounded-3xl border bg-gradient-to-br from-primary/10 via-background to-muted/60 px-6 py-10 sm:px-10 md:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-primary/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 left-1/3 size-72 rounded-full bg-primary/5 blur-3xl"
          />

          <div className="relative grid gap-10 lg:grid-cols-[1.5fr_0.5fr] lg:items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1.5 text-sm text-muted-foreground backdrop-blur">
                <GraduationCap className="size-4 text-primary" />
                Learn from people who do the work
              </div>

              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
                {firstName ? (
                  <>
                    Welcome back,{" "}
                    <span className="text-primary">{firstName}.</span>
                  </>
                ) : (
                  <>
                    Make room for{" "}
                    <span className="text-primary">what&apos;s next.</span>
                  </>
                )}
              </h1>

              <p className="max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
                Practical courses, scheduled cohorts, and live sessions with
                instructors who care whether the work actually lands.
              </p>

              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link href="/learn/catalog">
                    <Search className="mr-2 size-4" />
                    Explore courses
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/learn/cohorts">
                    <Users className="mr-2 size-4" />
                    Browse cohorts
                  </Link>
                </Button>
                {!user && (
                  <Button asChild size="lg" variant="ghost">
                    <Link href="/register">
                      Create an account
                      <ArrowUpRight className="ml-2 size-4" />
                    </Link>
                  </Button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
              <Metric
                label="Courses to explore"
                value={String(courses.length)}
                icon={<BookOpen className="size-4" />}
              />
              <Metric
                label="Active cohorts"
                value={String(discoverCohorts.length)}
                icon={<Users className="size-4" />}
              />
              <Metric
                label="Learners in cohorts"
                value={String(cohortLearners)}
                icon={<Sparkles className="size-4" />}
              />
            </div>
          </div>
        </section>
      )}

      {isStudent && (
        <OnboardingChecklist
          title="Set up your learning rhythm"
          description="Four small steps make the rest of the experience feel effortless."
          steps={onboardingSteps}
          storageKey="cohort-student-onboarding"
        />
      )}

      {isStudent && continueCourse && (
        <section className="space-y-5">
          <SectionHeader
            eyebrow="Your learning"
            title="Pick up where you left off"
            description="One click back into the lesson you were working on."
            action={
              <Button asChild variant="outline" size="sm">
                <Link href="/learn/courses">
                  My learning
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
            }
          />

          <Card className="overflow-hidden">
            <div className="grid md:grid-cols-[1.2fr_0.8fr]">
              <CardContent className="flex flex-col justify-center gap-5 p-6 sm:p-8">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <BookOpen className="size-4 text-primary" />
                  Continue learning
                </div>
                <h3 className="text-2xl font-semibold">
                  {continueCourse.title}
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">
                      {Math.round(progress?.percentage ?? 0)}%
                    </span>
                  </div>
                  <Progress value={progress?.percentage ?? 0} />
                </div>
                <div>
                  <Button asChild>
                    <Link
                      href={`/learn/courses/${continueCourse.slug}/lessons`}
                    >
                      Resume course
                      <ArrowRight className="ml-2 size-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
              <div className="relative hidden min-h-64 bg-muted md:block">
                <Image
                  src={
                    continueCourse.thumbnailUrl ||
                    "/images/thumbnail_placeholder.jpeg"
                  }
                  alt=""
                  fill
                  sizes="40vw"
                  className="object-cover"
                />
              </div>
            </div>
          </Card>
        </section>
      )}

      {/* Course Sections */}

      <section className="space-y-5">
        <SectionHeader
          eyebrow="Find your next skill"
          title="Explore courses"
          description="Start at your own pace. Every course comes with a community and a path into a cohort."
          action={
            <Button asChild variant="outline" size="sm">
              <Link href="/learn/catalog">
                Browse all
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          }
        />

        {error ? (
          <Card>
            <CardContent className="py-10 text-center">
              <p className="font-medium">Courses couldn&apos;t be loaded.</p>
              <p className="mt-1 text-sm text-muted-foreground">{error}</p>
              <Button
                className="mt-4"
                variant="outline"
                onClick={() => void fetchAllCourses()}
              >
                Try again
              </Button>
            </CardContent>
          </Card>
        ) : featuredCourses.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredCourses.map((item) => (
              <LearnCourseCard
                key={item.id}
                course={item}
                enrolled={enrolledCourseIds.includes(item.id)}
              />
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <Compass className="size-9 text-muted-foreground" />
              <h3 className="font-semibold">No published courses yet</h3>
              <p className="max-w-md text-sm text-muted-foreground">
                Check back soon to explore new courses from Cohort instructors.
              </p>
            </CardContent>
          </Card>
        )}
      </section>

      {/* Cohort Section*/}
      {featuredCohorts.length > 0 && (
        <section className="space-y-5">
          <SectionHeader
            eyebrow="Learn together"
            title="Cohorts starting soon"
            description="A cohort is a course with people in the room, a calendar, and an instructor who knows your name."
            action={
              <Button asChild variant="outline" size="sm">
                <Link href="/learn/cohorts">
                  All cohorts
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
            }
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCohorts.map((cohort) => (
              <CohortProductCard
                key={cohort.id}
                cohort={cohort}
                isMember={myCohortIds.has(cohort.id)}
                enrolled={enrolledCourseIds.includes(cohort.courseId)}
              />
            ))}
          </div>
        </section>
      )}

      {isStudent &&
        (upcomingSessions.length > 0 || communityUpdates.length > 0) && (
          <section className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 text-sm font-medium text-primary">
                    <CalendarDays className="size-4" />
                    Live learning
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                    Upcoming sessions
                  </h2>
                </div>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/learn/sessions">
                    View all
                    <ArrowRight className="ml-1 size-4" />
                  </Link>
                </Button>
              </div>

              {upcomingSessions.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="p-6 text-sm text-muted-foreground">
                    No sessions scheduled yet. They will appear here when your
                    creators go live.
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {upcomingSessions.map((session) => (
                    <LiveSessionCard
                      key={session.id}
                      session={session}
                      compact
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 text-sm font-medium text-primary">
                    <MessageCircle className="size-4" />
                    Community
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                    Latest from your courses
                  </h2>
                </div>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/learn/courses">
                    My courses
                    <ArrowRight className="ml-1 size-4" />
                  </Link>
                </Button>
              </div>

              {communityUpdates.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="p-6 text-sm text-muted-foreground">
                    No community posts yet. Join the conversation from any of
                    your enrolled courses.
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {communityUpdates.map((post) => (
                    <Card key={post.id}>
                      <CardContent className="space-y-2 p-4">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span className="font-semibold text-foreground">
                            {post.author.fullName}
                          </span>
                          {post.course && (
                            <>
                              <span>·</span>
                              <span>{post.course.title}</span>
                            </>
                          )}
                          <span className="ml-auto">
                            {new Date(post.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="line-clamp-3 whitespace-pre-line text-sm">
                          {post.content}
                        </p>
                        {post.course?.slug && (
                          <Button asChild size="sm" variant="ghost">
                            <Link
                              href={`/learn/courses/${post.course.slug}/community`}
                            >
                              Open discussion
                              <ArrowRight className="ml-1 size-3.5" />
                            </Link>
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

      {!user && (
        <section className="relative overflow-hidden rounded-3xl border bg-gradient-to-br from-primary/10 via-background to-muted/50 px-6 py-10 sm:px-10">
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl space-y-2">
              <Badge variant="secondary" className="gap-1.5">
                <CheckCircle2 className="size-3.5" />
                Free to explore
              </Badge>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Learn with a group, not in a vacuum.
              </h2>
              <p className="text-sm leading-6 text-muted-foreground sm:text-base">
                Create an account to enrol, join a cohort, and keep your live
                sessions in one place.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/register">Get started</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/login">Sign in</Link>
              </Button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function SectionHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-primary">{eyebrow}</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight">{title}</h2>
        {description && (
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
