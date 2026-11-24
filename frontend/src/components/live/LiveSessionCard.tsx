"use client";

import Link from "next/link";
import {
  CalendarDays,
  Clock,
  ExternalLink,
  Radio,
  Video,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LiveSession } from "@/lib/types/liveSession.types";

const platformLabel: Record<LiveSession["platform"], string> = {
  YOUTUBE_LIVE: "YouTube Live",
  TWITCH: "Twitch",
  GOOGLE_MEET: "Google Meet",
};

const platformIcon: Record<LiveSession["platform"], React.ElementType> = {
  YOUTUBE_LIVE: Radio,
  TWITCH: Radio,
  GOOGLE_MEET: Video,
};

export function LiveSessionCard({
  session,
  showContext = true,
  compact = false,
}: {
  session: LiveSession;
  showContext?: boolean;
  compact?: boolean;
}) {
  const startsAt = new Date(session.startsAt);
  const endsAt = session.endsAt ? new Date(session.endsAt) : null;
  const now = Date.now();
  const isLive =
    startsAt.getTime() <= now &&
    (!endsAt || endsAt.getTime() >= now);
  const Icon = platformIcon[session.platform];

  return (
    <Card className={compact ? "shadow-none" : undefined}>
      <CardContent className={compact ? "space-y-2 p-3" : "space-y-3 p-4"}>
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Icon className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold">{session.title}</p>
              {isLive && (
                <Badge className="bg-rose-600 text-[10px] text-white">
                  Live now
                </Badge>
              )}
            </div>
            {showContext && (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {session.cohort?.name || session.course?.title || "Cohort"}
              </p>
            )}
          </div>
          <Badge variant="outline" className="shrink-0 text-[10px]">
            {platformLabel[session.platform]}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-3.5" />
            {startsAt.toLocaleDateString(undefined, {
              weekday: "short",
              day: "numeric",
              month: "short",
            })}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="size-3.5" />
            {startsAt.toLocaleTimeString(undefined, {
              hour: "numeric",
              minute: "2-digit",
            })}
            {endsAt &&
              ` - ${endsAt.toLocaleTimeString(undefined, {
                hour: "numeric",
                minute: "2-digit",
              })}`}
          </span>
        </div>

        {!compact && session.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {session.description}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            asChild
            size="sm"
            variant={isLive ? "default" : "outline"}
          >
            <a href={session.joinUrl} target="_blank" rel="noreferrer">
              {isLive ? "Join now" : "Join link"}
              <ExternalLink className="ml-1.5 size-3.5" />
            </a>
          </Button>

          {session.course?.slug && (
            <Button asChild size="sm" variant="ghost">
              <Link href={`/learn/courses/${session.course.slug}`}>
                Course
              </Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
