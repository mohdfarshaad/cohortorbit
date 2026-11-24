"use client";

import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <AuthShell
      eyebrow="Join Cohort"
      title="Create your account"
      description="Learn with a cohort, publish a course, or do both. You can switch roles later."
    >
      <RegisterForm />
    </AuthShell>
  );
}
