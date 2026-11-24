import type { Cohort, CohortProductStats } from "@/lib/types/cohort.types";

export const COHORT_CAPACITY = 30;

export function getCohortProductStats(cohort: Cohort): CohortProductStats {
  const now = Date.now();
  const start = new Date(cohort.startDate).getTime();
  const end = new Date(cohort.endDate).getTime();
  const durationDays = Math.max(1, Math.round((end - start) / 86_400_000));

  return {
    seatsRemaining: Math.max(COHORT_CAPACITY - cohort._count.members, 0),
    durationWeeks: Math.max(1, Math.round(durationDays / 7)),
    isUpcoming: start > now,
    isActive: start <= now && end >= now,
    isFinished: end < now,
  };
}

export function formatCohortDateRange(cohort: Cohort): string {
  return `${new Date(cohort.startDate).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  })} – ${new Date(cohort.endDate).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;
}

export function formatPrice(price: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(price);
}
