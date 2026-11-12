"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Mail,
  Lock,
  Loader2,
  PersonStanding,
  Eye,
  EyeClosed,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/providers/AuthProvider";
import { Role } from "@/lib/types/user.types";
import Link from "next/link";

export function RegisterForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordShow, setPasswordShow] = useState(false);
  const [nextQuery, setNextQuery] = useState("");
  const [role, setRole] = useState<Role>(Role.STUDENT);

  const { register } = useAuth();

  useEffect(() => {
    const next = new URLSearchParams(window.location.search).get("next");
    if (next) setNextQuery(`?next=${encodeURIComponent(next)}`);
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setIsLoading(true);

    const form = new FormData(e.currentTarget);
    const fullName = form.get("fullName") as string;
    const email = form.get("email") as string;
    const password = form.get("password") as string;

    if (!email || !password) {
      toast.error("Email and password are required");
      setIsLoading(false);
      return;
    }

    try {
      const next = new URLSearchParams(window.location.search).get("next");
      await register({ fullName, email, password, role }, next);
      toast.success("Register Successful!");
    } catch (err) {
      console.error(err);
      toast.error("Register failed. Please check your credintials");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="grid gap-6"
    >
      <form onSubmit={handleSubmit}>
        <div className="grid gap-5 ">
          {/* Full Name Field */}
          <div className="grid gap-2">
            <Label
              htmlFor="fullName"
              className="text-sm font-medium text-white"
            >
              Full Name
            </Label>
            <div className="relative">
              <PersonStanding className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="fullName"
                name="fullName"
                type="text"
                placeholder=""
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="pl-10 h-11 transition-all text-white"
                required
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="role" className="text-sm font-medium text-white">
              I&apos;m here to
            </Label>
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
              className="h-11 rounded-md border border-input bg-background px-3 text-sm text-foreground"
            >
              <option value={Role.STUDENT}>Learn as a student</option>
              <option value={Role.INSTRUCTOR}>Teach as an instructor</option>
            </select>
          </div>
          {/* Email Field */}
          <div className="grid gap-2">
            <Label htmlFor="email" className="text-sm font-medium text-white">
              Email Address
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="me@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 h-11 transition-all text-white"
                required
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="grid gap-2">
            <div className="flex items-center justify-between text-white">
              <Label htmlFor="password" className="font-medium">
                Password
              </Label>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

              <Input
                id="password"
                name="password"
                type={passwordShow ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10 h-11 text-white transition-all"
                required
              />

              <button
                type="button"
                onClick={() => setPasswordShow(!passwordShow)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
                tabIndex={-1}
              >
                {passwordShow ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeClosed className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center space-x-2">
            <Checkbox id="remember" />
            <label
              htmlFor="remember"
              className="text-sm text-muted-foreground cursor-pointer select-none"
            >
              Remember me for 30 days
            </label>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full h-11 text-base font-semibold shadow-lg shadow-primary/20"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              "Create account"
            )}
          </Button>
        </div>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-slate-200"></span>
        </div>
      </div>

      <div className="flex justify-between">
        <p className="text-l  hover:underline font-medium">
          Already have an account?
        </p>
        <Link
          href={`/login${nextQuery}`}
          className="text-l  hover:underline font-medium"
        >
          Login
        </Link>
      </div>

      {/* Social Logins */}
      {/* <div className="grid grid-cols-2 gap-4">
        <Button
          variant="outline"
          className="h-11 font-medium border-slate-200 hover:bg-slate-50"
        >
          <Chrome className="mr-2 h-4 w-4" />
          Google
        </Button>
        <Button
          variant="outline"
          className="h-11 font-medium border-slate-200 hover:bg-slate-50"
        >
          <Github className="mr-2 h-4 w-4" />
          Github
        </Button>
      </div> */}
    </motion.div>
  );
}
