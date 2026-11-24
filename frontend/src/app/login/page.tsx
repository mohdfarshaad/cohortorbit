"use client";

import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to Cohort"
      description="Pick up where you left off. Your courses, cohorts, and live sessions are waiting."
    >
      <LoginForm />
    </AuthShell>
  );
}
