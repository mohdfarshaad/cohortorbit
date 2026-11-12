"use client";

import { Zap } from "lucide-react";
import { motion } from "framer-motion";
import { RegisterForm } from "@/components/auth/RegisterForm";
import Link from "next/link";

export default function RegisterPage() {
  return (
    <div className="min-h-screen grid lg:grid-cols-[3fr_1.2fr] bg-linear-to-br from-black via-neutral-950 to-black">
      {/* LEFT - LEARNING VALUE */}
      <div className="relative hidden lg:flex flex-col p-12 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 z-0">
          <div
            className="w-full h-full bg-cover bg-center scale-105"
            style={{ backgroundImage: "url('/login.jpg')" }}
          />
          <div className="absolute inset-0 bg-linear-to-r from-black/85 via-black/60 to-transparent" />
        </div>

        {/* Glow */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-white/10 blur-[120px] rounded-full z-0" />

        {/* Logo (top) */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative z-10 flex items-center gap-3 text-white"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 backdrop-blur border border-white/10">
            <Zap className="h-6 w-6" />
          </div>
          <Link href="/landing" className="text-2xl font-semibold">
            Cohort Orbit
          </Link>
        </motion.div>

        {/* Bottom Content */}
        <div className="relative z-10 mt-auto space-y-4 text-white max-w-md">
          <h2 className="text-3xl font-semibold leading-tight">
            Your learning journey starts here
          </h2>

          <p className="text-sm text-white/60">
            Built for learners who want to go beyond tutorials
          </p>
        </div>
      </div>
      {/* RIGHT - FORM */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md space-y-8"
        >
          {/* Card */}
          <div className="bg-white/5 backdrop-blur-2xl border border-white/10 p-8 rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
            {/* Mobile Logo */}
            <div className="flex items-center justify-center lg:hidden mb-6">
              <Link
                href="/landing"
                className="flex items-center gap-2 text-white font-semibold text-lg"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 border border-white/10">
                  <Zap className="h-5 w-5" />
                </div>
                Cohort Orbit
              </Link>
            </div>

            {/* Heading */}
            <div className="text-center lg:text-left space-y-2 text-white">
              <h1 className="text-3xl font-semibold tracking-tight">
                Create your account
              </h1>
              <p className="text-sm text-white/60">
                Start managing your institution in minutes
              </p>
            </div>

            {/* Form */}
            <div className="mt-6">
              <RegisterForm />
            </div>
          </div>

          {/* Footer note */}
          <p className="text-center text-xs text-white/40">
            Secure • Scalable • Built for modern education
          </p>
        </motion.div>
      </div>
    </div>
  );
}
