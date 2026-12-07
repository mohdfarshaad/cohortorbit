"use client";

import Link from "next/link";

import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to Cohort"
      description="Pick up where you left off. Your courses, cohorts, and live sessions are waiting."
      footer={
        <span>
          Just exploring?{" "}
          <Link
            href="/demo"
            className="font-medium text-primary transition-colors hover:text-primary/80"
          >
            Try the recruiter demo
          </Link>
        </span>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
