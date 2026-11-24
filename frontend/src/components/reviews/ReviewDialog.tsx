"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  CreateReviewDTO,
  createReviewSchema,
} from "@/lib/schemas/review.schema";
import { Review } from "@/lib/types/review.types";

interface ReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  review?: Review | null;
  courseTitle?: string;
  loading?: boolean;
  onSubmit: (data: CreateReviewDTO) => Promise<boolean>;
}

export function ReviewDialog({
  open,
  onOpenChange,
  review,
  courseTitle,
  loading = false,
  onSubmit,
}: ReviewDialogProps) {
  const [rating, setRating] = useState(review?.rating ?? 5);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState(review?.comment ?? "");
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setRating(review?.rating ?? 5);
    setHoveredRating(0);
    setComment(review?.comment ?? "");
    setValidationError(null);
  }, [open, review]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);

    const payload = {
      rating,
      comment: comment.trim() ? comment.trim() : undefined,
    };

    const parsed = createReviewSchema.safeParse(payload);
    if (!parsed.success) {
      setValidationError(
        parsed.error.issues[0]?.message ||
          "Add a rating and at least 8 characters of feedback.",
      );
      return;
    }

    const saved = await onSubmit(parsed.data);
    if (saved) onOpenChange(false);
  };

  const displayRating = hoveredRating || rating;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={handleSubmit} className="space-y-5">
          <DialogHeader>
            <DialogTitle>
              {review ? "Update your review" : "Share your experience"}
            </DialogTitle>
            <DialogDescription>
              {courseTitle
                ? `Help other learners decide if ${courseTitle} is right for them.`
                : "Tell other learners what the course was like."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <p className="text-sm font-medium">Your rating</p>
            <div
              className="flex items-center gap-1"
              onMouseLeave={() => setHoveredRating(0)}
            >
              {Array.from({ length: 5 }).map((_, index) => {
                const value = index + 1;

                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    onMouseEnter={() => setHoveredRating(value)}
                    aria-label={`Rate ${value} out of 5`}
                    aria-pressed={rating === value}
                    className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Star
                      className={`size-8 ${
                        value <= displayRating
                          ? "fill-amber-400 text-amber-400"
                          : "text-muted-foreground/40"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground">
              {rating} of 5 stars
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="review-comment" className="text-sm font-medium">
              Your review <span className="text-muted-foreground">(optional)</span>
            </label>
            <Textarea
              id="review-comment"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="What did you learn? What worked well for you?"
              rows={5}
              maxLength={2000}
            />
            <p className="text-xs text-muted-foreground">
              {comment.length}/2000 characters
            </p>
          </div>

          {validationError && (
            <p className="text-sm text-destructive">{validationError}</p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : review ? "Update review" : "Post review"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
