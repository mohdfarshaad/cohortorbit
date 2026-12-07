"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, Sparkles, Star, Users } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import useCreator from "@/hooks/useCreator";

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function CreatorsPage() {
  const { creators, loading, error, fetchCreators } = useCreator();
  const [search, setSearch] = useState("");

  useEffect(() => {
    void fetchCreators();
  }, [fetchCreators]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchCreators(search.trim() || undefined);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [search, fetchCreators]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 md:py-12">
      <header className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1.5 text-sm text-muted-foreground">
          <Sparkles className="size-4 text-primary" />
          Learn from practitioners, not just presenters
        </div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Browse creators
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Find the people behind the courses, follow their work, and join their
          upcoming live sessions.
        </p>
      </header>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search creators"
          className="pl-9"
        />
      </div>

      {error && (
        <Card>
          <CardContent className="p-4 text-sm text-destructive">
            {error}
          </CardContent>
        </Card>
      )}

      {loading && creators.length === 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-64 rounded-xl" />
          ))}
        </div>
      ) : creators.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-2 p-12 text-center">
            <Users className="size-9 text-muted-foreground" />
            <p className="font-semibold">No creators found</p>
            <p className="text-sm text-muted-foreground">
              Try a different search or check back soon.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {creators.map((creator) => (
            <Card key={creator.id} className="flex flex-col">
              <CardContent className="flex flex-1 flex-col gap-4 p-5">
                <div className="flex items-start gap-3">
                  <Avatar className="size-14">
                    <AvatarImage src={creator.avatarUrl || undefined} />
                    <AvatarFallback>
                      {initials(creator.fullName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <h2 className="truncate font-semibold">
                      {creator.fullName}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {creator.courseCount}{" "}
                      {creator.courseCount === 1 ? "course" : "courses"}
                    </p>
                  </div>
                </div>

                <p className="line-clamp-3 min-h-16 text-sm text-muted-foreground">
                  {creator.bio ||
                    "Creating practical learning experiences on Cohort."}
                </p>

                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="gap-1">
                    <Users className="size-3" />
                    {creator.studentCount} learners
                  </Badge>
                  {creator.reviewCount > 0 && (
                    <Badge variant="outline" className="gap-1">
                      <Star className="size-3 fill-amber-400 text-amber-400" />
                      {creator.averageRating.toFixed(1)}
                    </Badge>
                  )}
                  {creator.hostedSessions.length > 0 && (
                    <Badge variant="outline">
                      {creator.hostedSessions.length} upcoming
                    </Badge>
                  )}
                </div>

                <Button asChild variant="outline" className="mt-auto w-full">
                  <Link href={`/learn/creators/${creator.id}`}>
                    View creator
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
