"use client";

import { LoginForm } from "@/components/auth/LoginForm";
import { Zap } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="min-h-screen grid lg:grid-cols-[3fr_1.2fr] bg-linear-to-br from-black via-neutral-900 to-black">
      {/* LEFT - IMAGE */}
      <div className="relative hidden lg:flex flex-col p-12 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 z-0">
          <div
            className="w-full h-full bg-cover bg-center scale-105"
            style={{ backgroundImage: "url('/login.jpg')" }}
          />
          <div className="absolute inset-0 bg-linear-to-r from-black/80 via-black/50 to-transparent" />
        </div>

        {/* Glow */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-white/10 blur-[120px] rounded-full z-0" />

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 flex items-center gap-3 font-semibold text-2xl text-white"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
            <Zap className="h-6 w-6 text-white" />
          </div>
          <Link href="/landing">Cohort Orbit</Link>
        </motion.div>

        {/* Tagline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="relative z-10 mt-auto text-white max-w-md"
        >
          <h2 className="text-3xl font-bold leading-tight">
            Learn faster. Build smarter.
          </h2>
          <p className="mt-3 text-white/60">
            Join your cohort and start mastering real-world skills with guided
            learning.
          </p>
        </motion.div>
      </div>

      {/* RIGHT - FORM */}
      <div className="flex items-center justify-center p-6 sm:p-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md space-y-6 bg-white/5 backdrop-blur-2xl border border-white/10 p-8 rounded-2xl shadow-[0_20px_80px_rgba(0,0,0,0.6)]"
        >
          {/* Mobile Logo */}
          <div className="flex items-center justify-center lg:hidden text-white">
            <Link
              href="/landing"
              className="flex items-center gap-2 font-semibold text-xl"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 border border-white/10">
                <Zap className="h-5 w-5 text-white" />
              </div>
              Cohort Orbit
            </Link>
          </div>

          {/* Title */}
          <div className="text-center lg:text-left text-white space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">
              Welcome back
            </h1>
            <p className="text-sm text-white/60">
              Enter your email and password to continue
            </p>
          </div>

          {/* Form */}
          <LoginForm />

          {/* Footer hint */}
          <p className="text-xs text-white/40 text-center">
            New here? Just continue — we’ll set everything up for you.
          </p>
        </motion.div>
      </div>
    </div>
  );
}