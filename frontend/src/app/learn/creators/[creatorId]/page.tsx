"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Github,
  Globe,
  Linkedin,
  Star,
  Users,
  Youtube,
} from "lucide-react";

import { LiveSessionCard } from "@/components/live/LiveSessionCard";
import { LearnCourseCard } from "@/components/learn/LearnCourseCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import useCreator from "@/hooks/useCreator";
import useEnrollment from "@/hooks/useEnrollment";

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function CreatorProfilePage() {
  const { creatorId } = useParams<{ creatorId: string }>();
  const { creator, loading, error, fetchCreator } = useCreator();
  const { enrolledCourseIds, getStudentCourses } = useEnrollment();

  useEffect(() => {
    if (creatorId) void fetchCreator(creatorId);
  }, [creatorId, fetchCreator]);

  useEffect(() => {
    void getStudentCourses();
  }, [getStudentCourses]);

  if (loading && !creator) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
        <Skeleton className="h-52 rounded-2xl" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-72 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!creator) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <Card>
          <CardContent className="space-y-4 py-12">
            <h1 className="text-2xl font-semibold">Creator not found</h1>
            <p className="text-sm text-muted-foreground">
              {error || "This creator profile is unavailable."}
            </p>
            <Button asChild variant="outline">
              <Link href="/learn/creators">
                <ArrowLeft className="mr-2 size-4" />
                All creators
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const socials = [
    { href: creator.websiteUrl, label: "Website", Icon: Globe },
    { href: creator.youtubeUrl, label: "YouTube", Icon: Youtube },
    { href: creator.twitterUrl, label: "X / Twitter", Icon: Star },
    { href: creator.linkedinUrl, label: "LinkedIn", Icon: Linkedin },
    { href: creator.githubUrl, label: "GitHub", Icon: Github },
  ].filter((social) => Boolean(social.href));

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 md:py-12">
      <Button asChild variant="ghost" size="sm" className="-ml-3">
        <Link href="/learn/creators">
          <ArrowLeft className="mr-2 size-4" />
          All creators
        </Link>
      </Button>

      <section className="overflow-hidden rounded-3xl border bg-gradient-to-br from-primary/10 via-background to-muted/60 p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <Avatar className="size-24 border bg-background">
            <AvatarImage src={creator.avatarUrl || undefined} />
            <AvatarFallback className="text-2xl">
              {initials(creator.fullName)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <p className="text-sm font-medium text-primary">Creator</p>
              <h1 className="text-3xl font-semibold tracking-tight">
                {creator.fullName}
              </h1>
            </div>

            <p className="max-w-3xl whitespace-pre-line text-muted-foreground">
              {creator.bio ||
                "This creator is building practical courses and live learning experiences on Cohort."}
            </p>

            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="gap-1">
                <Users className="size-3" />
                {creator.studentCount} learners
              </Badge>
              <Badge variant="secondary">
                {creator.courseCount}{" "}
                {creator.courseCount === 1 ? "course" : "courses"}
              </Badge>
              {creator.reviewCount > 0 && (
                <Badge variant="outline" className="gap-1">
                  <Star className="size-3 fill-amber-400 text-amber-400" />
                  {creator.averageRating.toFixed(1)} ({creator.reviewCount})
                </Badge>
              )}
            </div>

            {socials.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {socials.map(({ href, label, Icon }) => (
                  <Button key={label} asChild size="sm" variant="outline">
                    <a href={href!} target="_blank" rel="noreferrer">
                      <Icon className="mr-1.5 size-3.5" />
                      {label}
                    </a>
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Courses by {creator.fullName.split(/\s+/)[0]}
          </h2>
          <p className="text-sm text-muted-foreground">
            Structured courses with lessons, progress, and community.
          </p>
        </div>

        {creator.courses.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="p-10 text-center text-sm text-muted-foreground">
              No published courses yet.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {creator.courses.map((course) => (
              <LearnCourseCard
                key={course.id}
                course={course}
                enrolled={enrolledCourseIds.includes(course.id)}
              />
            ))}
          </div>
        )}
      </section>

      {creator.hostedSessions.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Upcoming live sessions
            </h2>
            <p className="text-sm text-muted-foreground">
              Join live conversations, workshops, and streamed sessions.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {creator.hostedSessions.map((session) => (
              <LiveSessionCard key={session.id} session={session} />
            ))}
          </div>
        </section>
      )}

      {creator.createdCohorts.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Cohorts</h2>
            <p className="text-sm text-muted-foreground">
              Time-bound learning groups led by this creator.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {creator.createdCohorts.map((cohort) => (
              <Card key={cohort.id}>
                {cohort.imageUrl && (
                  <div className="relative aspect-[2/1] overflow-hidden rounded-t-xl">
                    <Image
                      src={cohort.imageUrl}
                      alt={`${cohort.name} cohort`}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                )}
                <CardContent className="space-y-2 p-5">
                  <h3 className="font-semibold">{cohort.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {cohort.course.title}
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarDays className="size-3.5" />
                    {new Date(cohort.startDate).toLocaleDateString()} -{" "}
                    {new Date(cohort.endDate).toLocaleDateString()}
                  </p>
                  <Badge variant="secondary">
                    {cohort._count.members} members
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
