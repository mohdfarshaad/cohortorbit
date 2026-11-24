"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";

import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthAPI } from "@/lib/api/auth.api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    try {
      const res = await AuthAPI.forgotPassword({ email: email.trim() });
      const data = res?.data;

      setMessage(
        data?.message ||
          "If an account exists for this email, a reset link has been created.",
      );
      setResetToken(data?.resetToken ?? null);
      toast.success("Password reset requested");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not start the password reset",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Account recovery"
      title="Forgot your password?"
      description="Enter the email linked to your account and we will create a reset link."
      footer={
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 font-medium text-foreground hover:underline"
        >
          <ArrowLeft className="size-4" />
          Back to sign in
        </Link>
      }
    >
      {message ? (
        <div className="space-y-4">
          <p className="rounded-lg border bg-muted/40 p-3 text-sm">
            {message}
          </p>

          {resetToken && (
            <div className="space-y-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-900 dark:text-amber-100">
              <p className="font-medium">
                Development mode: no mail transport is configured yet.
              </p>
              <p className="text-xs">
                Use the link below to reset the password. This token is only
                returned outside production.
              </p>
              <Button asChild size="sm" className="mt-1">
                <Link href={`/reset-password?token=${resetToken}`}>
                  Reset password now
                </Link>
              </Button>
            </div>
          )}

          <Button asChild variant="outline" className="w-full">
            <Link href="/login">Return to sign in</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-2">
            <Label htmlFor="email">Email address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="me@example.com"
                className="h-11 pl-10"
                required
              />
            </div>
          </div>

          <Button type="submit" className="h-11 w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
            Send reset link
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
