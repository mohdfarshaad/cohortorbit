"use client";

import { useEffect, useMemo, useState } from "react";
import { MessageSquare, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import DeleteConfirmDialog from "@/components/common/DeleteConfirmDialog";
import { RatingStars } from "@/components/reviews/RatingStars";
import { ReviewDialog } from "@/components/reviews/ReviewDialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import useReviews from "@/hooks/useReviews";
import type { CreateReviewDTO } from "@/lib/schemas/review.schema";
import type { Review } from "@/lib/types/review.types";
import { useAuth } from "@/providers/AuthProvider";

interface CourseReviewsProps {
  courseId: string;
  courseTitle?: string;
  canReview?: boolean;
  className?: string;
}

function getInitials(name?: string) {
  if (!name) return "U";
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatReviewDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function CourseReviews({
  courseId,
  courseTitle,
  canReview = false,
  className,
}: CourseReviewsProps) {
  const { user } = useAuth();
  const {
    reviews,
    averageRating,
    reviewCount,
    loading,
    fetchCourseReviews,
    createReview,
    updateReview,
    deleteReview,
  } = useReviews();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (courseId) void fetchCourseReviews(courseId);
  }, [courseId, fetchCourseReviews]);

  const ownReview = useMemo(
    () => reviews.find((review) => review.userId === user?.id) ?? null,
    [reviews, user?.id],
  );

  const distribution = useMemo(
    () =>
      [5, 4, 3, 2, 1].map((value) => ({
        value,
        count: reviews.filter((review) => review.rating === value).length,
      })),
    [reviews],
  );

  const handleSubmit = async (data: CreateReviewDTO) => {
    setSaving(true);
    const saved = ownReview
      ? await updateReview(ownReview.id, courseId, data)
      : await createReview(courseId, data);
    setSaving(false);

    if (!saved) {
      toast.error("We couldn't save your review. Please try again.");
      return false;
    }

    toast.success(
      ownReview ? "Your review was updated." : "Thanks for reviewing this course.",
    );
    return true;
  };

  const handleDelete = async () => {
    if (!ownReview) return;

    setDeleting(true);
    const deleted = await deleteReview(ownReview.id, courseId);
    setDeleting(false);
    setDeleteOpen(false);

    if (!deleted) {
      toast.error("We couldn't delete your review. Please try again.");
      return;
    }

    toast.success("Your review was deleted.");
  };

  const emptyState = !loading && reviews.length === 0;

  return (
    <section className={className ?? "space-y-6 border-t pt-8"}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Student reviews</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Real feedback from learners who have taken this course.
          </p>
        </div>

        {canReview && (
          <Button
            type="button"
            variant={ownReview ? "outline" : "default"}
            onClick={() => setDialogOpen(true)}
          >
            <Pencil className="size-4" />
            {ownReview ? "Edit your review" : "Write a review"}
          </Button>
        )}
      </div>

      {reviewCount > 0 && (
        <Card>
          <CardContent className="grid gap-6 p-5 sm:grid-cols-[180px_minmax(0,1fr)] sm:p-6">
            <div className="flex flex-col items-center justify-center rounded-lg bg-muted/50 p-4 text-center">
              <span className="text-4xl font-semibold">
                {averageRating.toFixed(1)}
              </span>
              <RatingStars rating={averageRating} className="mt-2" />
              <span className="mt-2 text-xs text-muted-foreground">
                {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
              </span>
            </div>

            <div className="space-y-2">
              {distribution.map(({ value, count }) => {
                const width =
                  reviewCount === 0 ? 0 : Math.round((count / reviewCount) * 100);

                return (
                  <div key={value} className="flex items-center gap-3 text-sm">
                    <span className="w-10 shrink-0 text-muted-foreground">
                      {value} star
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-amber-400 transition-[width]"
                        style={{ width: `${width}%` }}
                      />
                    </div>
                    <span className="w-8 shrink-0 text-right text-xs text-muted-foreground">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {emptyState ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <MessageSquare className="size-8 text-muted-foreground" />
            <h3 className="font-semibold">No reviews yet</h3>
            <p className="max-w-md text-sm text-muted-foreground">
              {canReview
                ? "Be the first learner to share feedback about this course."
                : "Reviews will appear here once learners start sharing their experience."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              isOwner={review.userId === user?.id}
              onEdit={() => setDialogOpen(true)}
              onDelete={() => setDeleteOpen(true)}
            />
          ))}
        </div>
      )}

      <ReviewDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        review={ownReview}
        courseTitle={courseTitle}
        loading={saving}
        onSubmit={handleSubmit}
      />

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleDelete}
        title="Delete your review?"
        description="This removes your rating and feedback from this course. You can always write a new review later."
        isLoading={deleting}
      />
    </section>
  );
}

function ReviewCard({
  review,
  isOwner,
  onEdit,
  onDelete,
}: {
  review: Review;
  isOwner: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Card>
      <CardContent className="space-y-3 p-5">
        <div className="flex items-start gap-3">
          <Avatar>
            <AvatarImage src={review.user?.avatarUrl || undefined} />
            <AvatarFallback>
              {getInitials(review.user?.fullName)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold">
                  {review.user?.fullName || "Cohort learner"}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <RatingStars rating={review.rating} size="sm" />
                  <span className="text-xs text-muted-foreground">
                    {formatReviewDate(review.createdAt)}
                  </span>
                </div>
              </div>

              {isOwner && (
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={onEdit}
                    aria-label="Edit your review"
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="text-destructive hover:text-destructive"
                    onClick={onDelete}
                    aria-label="Delete your review"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              )}
            </div>

            {review.comment && (
              <p className="mt-3 whitespace-pre-line text-sm leading-6 text-muted-foreground">
                {review.comment}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
