"use client";

import { LoginForm } from "@/components/auth/LoginForm";
import { Zap, Quote } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left Side: Branding & Visuals (Hidden on mobile) */}
      <div className="relative hidden lg:flex flex-col p-12 overflow-hidden">
        {/* Background */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full blur-[100px]" />
        </div>

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 flex items-center gap-2 font-bold text-2xl tracking-tighter"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl">
            <Zap className="h-6 w-6 fill-current" />
          </div>
          <Link href="/landing">Cohort Orbit</Link>
        </motion.div>

        {/* Quote */}
        <div className="relative z-10 mt-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <Quote className="h-12 w-12 mb-4" />
            <h2 className="text-4xl font-semibold leading-tight mb-6">
              The best way to predict the future is to create it through
              education
            </h2>
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full overflow-hidden">
                <Image
                  src="/images/avatar.png"
                  width={50}
                  height={50}
                  alt="Testimonial"
                />
              </div>
              <div>
                <p className="font-medium">Joe Instructor</p>
                <p className="text-sm">Founder of Orbit Academy</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="flex items-center justify-center p-6 sm:p-8">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile Logo */}
          <div className="flex items-center justify-center lg:hidden">
            <Link
              href="/landing"
              className="flex items-center gap-2 font-bold text-xl"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl">
                <Zap className="h-5 w-5 fill-current" />
              </div>
              Cohort Orbit
            </Link>
          </div>

          {/* Title */}
          <div className="flex flex-col space-y-2 text-center lg:text-left">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Welcome back
            </h1>
            <p className="text-sm text-muted-foreground">
              Enter your credentials to access your dashboard.
            </p>
          </div>

          {/* Form */}
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
