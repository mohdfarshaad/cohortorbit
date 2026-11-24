"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Eye,
  EyeClosed,
  Loader2,
  Lock,
  Mail,
  PersonStanding,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/providers/AuthProvider";
import { Role } from "@/lib/types/user.types";

export function RegisterForm() {
  const { register } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordShow, setPasswordShow] = useState(false);
  const [nextQuery, setNextQuery] = useState("");
  const [role, setRole] = useState<Role>(Role.STUDENT);

  useEffect(() => {
    const next = new URLSearchParams(window.location.search).get("next");
    if (next) setNextQuery(`?next=${encodeURIComponent(next)}`);
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const name = fullName.trim();
    const address = email.trim();

    if (name.length < 2) {
      toast.error("Please enter your full name");
      return;
    }

    if (!address || password.length < 6) {
      toast.error("Enter a valid email and a password of at least 6 characters");
      return;
    }

    setIsLoading(true);

    try {
      const next = new URLSearchParams(window.location.search).get("next");
      await register({ fullName: name, email: address, password, role }, next);
      toast.success("Your account is ready");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Registration failed. Please check your details.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-2">
          <Label htmlFor="fullName">Full name</Label>
          <div className="relative">
            <PersonStanding className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="h-11 pl-10"
              required
            />
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="role">I want to</Label>
          <select
            id="role"
            name="role"
            value={role}
            onChange={(event) =>
              setRole(
                event.target.value === Role.INSTRUCTOR
                  ? Role.INSTRUCTOR
                  : Role.STUDENT,
              )
            }
            className="h-11 rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <option value={Role.STUDENT}>Learn as a student</option>
            <option value={Role.INSTRUCTOR}>Teach as an instructor</option>
          </select>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="email">Email address</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="me@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-11 pl-10"
              required
            />
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              name="password"
              type={passwordShow ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-11 pl-10 pr-10"
              minLength={6}
              required
            />
            <button
              type="button"
              onClick={() => setPasswordShow(!passwordShow)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
              aria-label={passwordShow ? "Hide password" : "Show password"}
              tabIndex={-1}
            >
              {passwordShow ? (
                <Eye className="size-4" />
              ) : (
                <EyeClosed className="size-4" />
              )}
            </button>
          </div>
          <p className="text-xs text-muted-foreground">
            Use at least 6 characters. You can change this later in settings.
          </p>
        </div>

        <Button type="submit" className="h-11 w-full" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              Creating account...
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>

      <p className="border-t pt-5 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={`/login${nextQuery}`}
          className="font-medium text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
    </motion.div>
  );
}
