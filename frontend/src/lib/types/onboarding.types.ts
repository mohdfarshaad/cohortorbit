import type { ElementType } from "react";

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  href: string;
  actionLabel: string;
  completed: boolean;
  icon?: ElementType;
}

export interface OnboardingChecklistProps {
  title: string;
  description: string;
  steps: OnboardingStep[];
  storageKey: string;
  className?: string;
}
