"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Eye,
  EyeClosed,
  GraduationCap,
  Loader2,
  LockKeyhole,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/providers/AuthProvider";

type DemoRole = "creator" | "student";

const demoPassword = "bl9saW1pdD0xJmNvbm5lY3Rfd";

const demoAccounts = {
  creator: [
    { name: "Alice Academy", email: "alice@academy.dev" },
    { name: "John Doe", email: "john@academy.dev" },
  ],
  student: [
    { name: "Maya Patel", email: "maya@student.dev" },
    { name: "Liam Chen", email: "liam@student.dev" },
    { name: "Sofia Rossi", email: "sofia@student.dev" },
    { name: "Noah Williams", email: "noah@student.dev" },
    { name: "Aisha Khan", email: "aisha@student.dev" },
    { name: "Diego Alvarez", email: "diego@student.dev" },
  ],
} satisfies Record<DemoRole, Array<{ name: string; email: string }>>;

const roleDetails: Record<
  DemoRole,
  { title: string; description: string; destination: string }
> = {
  creator: {
    title: "Creator",
    description: "Build courses, manage cohorts, and publish your storefront.",
    destination: "Studio",
  },
  student: {
    title: "Student",
    description: "Explore courses, learn through modules, and track progress.",
    destination: "Learn",
  },
};

export default function DemoPage() {
  const { login } = useAuth();
  const [role, setRole] = useState<DemoRole>("creator");
  const [selectedEmail, setSelectedEmail] = useState(
    demoAccounts.creator[0].email,
  );
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const selectedAccount =
    demoAccounts[role].find((account) => account.email === selectedEmail) ??
    demoAccounts[role][0];

  const handleRoleChange = (nextRole: DemoRole) => {
    setRole(nextRole);
    setSelectedEmail(demoAccounts[nextRole][0].email);
  };

  const handleSignIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    try {
      await login({ email: selectedAccount.email, password: demoPassword });
      toast.success(`Welcome to the ${roleDetails[role].destination} demo`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Demo sign in failed. Make sure the demo seed data is available.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Recruiter demo"
      title="Explore CohortOrbit"
      description="Choose a perspective and jump straight into a seeded account. No sign-up needed."
      footer={
        <span>
          Demo accounts are for evaluation only.{" "}
          <Link
            href="/login"
            className="font-medium text-primary transition-colors hover:text-primary/80"
          >
            Go to regular sign in
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSignIn} className="space-y-5">
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">Choose a role</legend>
          <div className="grid grid-cols-2 gap-3">
            {(["creator", "student"] as const).map((option) => {
              const isSelected = role === option;
              const Icon = option === "creator" ? Sparkles : GraduationCap;

              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleRoleChange(option)}
                  className={`rounded-xl border p-3 text-left transition-colors ${
                    isSelected
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "hover:border-primary/40 hover:bg-muted/50"
                  }`}
                >
                  <Icon
                    className={`mb-3 size-5 ${
                      isSelected ? "text-primary" : "text-muted-foreground"
                    }`}
                  />
                  <span className="block text-sm font-semibold">
                    {roleDetails[option].title}
                  </span>
                  <span className="mt-1 block min-h-10 text-xs leading-5 text-muted-foreground">
                    {roleDetails[option].description}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="grid gap-2">
          <Label htmlFor="demo-account">Demo account</Label>
          <select
            id="demo-account"
            value={selectedAccount.email}
            onChange={(event) => setSelectedEmail(event.target.value)}
            className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            {demoAccounts[role].map((account) => (
              <option key={account.email} value={account.email}>
                {account.name} · {account.email}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="demo-email">Email address</Label>
          <Input
            id="demo-email"
            type="email"
            value={selectedAccount.email}
            readOnly
            className="h-11 bg-muted/40"
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="demo-password">Demo password</Label>
          <div className="relative">
            <LockKeyhole className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="demo-password"
              type={passwordVisible ? "text" : "password"}
              value={demoPassword}
              readOnly
              className="h-11 pl-10 pr-10"
            />
            <button
              type="button"
              onClick={() => setPasswordVisible((visible) => !visible)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
              aria-label={passwordVisible ? "Hide password" : "Show password"}
            >
              {passwordVisible ? (
                <Eye className="size-4" />
              ) : (
                <EyeClosed className="size-4" />
              )}
            </button>
          </div>
        </div>

        <Button type="submit" className="h-11 w-full" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              <BookOpen className="mr-2 size-4" />
              Explore as {roleDetails[role].title}
              <ArrowRight className="ml-auto size-4" />
            </>
          )}
        </Button>

        <p className="text-center text-xs leading-5 text-muted-foreground">
          Your selected account opens directly in {roleDetails[role].destination}.
          Seed the database before using the demo page.
        </p>
      </form>
    </AuthShell>
  );
}
