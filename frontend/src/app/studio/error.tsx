"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface StudioErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function StudioError({ error, reset }: StudioErrorProps) {
  useEffect(() => {
    console.error("Studio route error:", error);
  }, [error]);

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <TriangleAlert className="size-6" />
        </span>
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Studio could not load
          </h1>
          <p className="max-w-md text-sm text-muted-foreground">
            {error.message || "Something went wrong while loading your workspace."}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button onClick={reset}>
            <RotateCcw className="mr-2 size-4" />
            Try again
          </Button>
          <Button asChild variant="outline">
            <Link href="/studio">Back to dashboard</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
