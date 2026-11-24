"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronRight, Sparkles, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { OnboardingChecklistProps } from "@/lib/types/onboarding.types";

export function OnboardingChecklist({
  title,
  description,
  steps,
  storageKey,
  className,
}: OnboardingChecklistProps) {
  const [dismissed, setDismissed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setDismissed(window.localStorage.getItem(storageKey) === "dismissed");
    } catch {
      setDismissed(false);
    } finally {
      setReady(true);
    }
  }, [storageKey]);

  const completed = useMemo(
    () => steps.filter((step) => step.completed).length,
    [steps],
  );
  const percentage = steps.length === 0 ? 0 : (completed / steps.length) * 100;
  const allDone = steps.length > 0 && completed === steps.length;

  if (!ready || dismissed || allDone) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(storageKey, "dismissed");
    } catch {
      // Ignore storage failures (private mode, disabled storage).
    }
  };

  return (
    <Card
      className={[
        "relative overflow-hidden border-primary/20 bg-gradient-to-br from-primary/10 via-background to-background",
        className ?? "",
      ].join(" ")}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-primary/10 blur-3xl"
      />

      <CardContent className="relative space-y-5 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="flex items-center gap-2 text-sm font-medium text-primary">
              <Sparkles className="size-4" />
              Getting started
            </p>
            <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
            <p className="max-w-xl text-sm text-muted-foreground">
              {description}
            </p>
          </div>

          <Button
            variant="ghost"
            size="icon"
            aria-label="Dismiss onboarding checklist"
            onClick={dismiss}
            className="shrink-0"
          >
            <X className="size-4" />
          </Button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {completed} of {steps.length} steps complete
            </span>
            <span className="font-medium text-foreground">
              {Math.round(percentage)}%
            </span>
          </div>
          <Progress value={percentage} className="h-1.5" />
        </div>

        <ol className="grid gap-2 md:grid-cols-2">
          {steps.map((step) => {
            const Icon = step.icon ?? ChevronRight;

            return (
              <li key={step.id}>
                <Link
                  href={step.href}
                  className="group flex items-start gap-3 rounded-xl border bg-background/70 p-3 transition-colors hover:border-primary/40 hover:bg-background"
                >
                  <span
                    className={[
                      "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border",
                      step.completed
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : "bg-muted text-muted-foreground",
                    ].join(" ")}
                  >
                    {step.completed ? (
                      <Check className="size-3.5" />
                    ) : (
                      <Icon className="size-3.5" />
                    )}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span
                      className={[
                        "block text-sm font-medium",
                        step.completed
                          ? "text-muted-foreground line-through"
                          : "text-foreground",
                      ].join(" ")}
                    >
                      {step.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {step.description}
                    </span>
                  </span>

                  {!step.completed && (
                    <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                      {step.actionLabel}
                      <ArrowRight className="size-3" />
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}
