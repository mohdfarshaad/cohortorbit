"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface LearnErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function LearnError({ error, reset }: LearnErrorProps) {
  useEffect(() => {
    console.error("Learn route error:", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <TriangleAlert className="size-6" />
          </span>
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">
              This page hit a snag
            </h1>
            <p className="max-w-md text-sm text-muted-foreground">
              {error.message || "Something went wrong while loading the marketplace."}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={reset}>
              <RotateCcw className="mr-2 size-4" />
              Try again
            </Button>
            <Button asChild variant="outline">
              <Link href="/learn">Back to learn</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
