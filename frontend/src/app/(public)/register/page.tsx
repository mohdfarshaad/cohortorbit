"use client";

import { Zap } from "lucide-react";
import { motion } from "framer-motion";
import { RegisterForm } from "@/components/auth/RegisterForm";
import Link from "next/link";

export default function RegisterPage() {
  return (
    <div className="min-h-screen grid lg:grid-cols-[3fr_1.2fr] bg-black">
      {/* LEFT - IMAGE */}
      <div className="relative hidden lg:flex flex-col p-12 overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <div
            className="w-full h-full bg-cover bg-center"
            style={{ backgroundImage: "url('/login.jpg')" }}
          />
          <div className="absolute inset-0 bg-linear-to-r from-black/70 via-black/40 to-transparent" />
        </div>

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative z-10 flex items-center gap-2 font-bold text-2xl text-white"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 backdrop-blur">
            <Zap className="h-6 w-6 text-white" />
          </div>
          <Link href="/landing">Cohort Orbit</Link>
        </motion.div>
      </div>

      {/* RIGHT - FORM */}
      <div className="flex items-center justify-center p-6 sm:p-8 bg-black">
        <div className="w-full max-w-md space-y-6 bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-2xl shadow-2xl">
          {/* Mobile Logo */}
          <div className="flex items-center justify-center lg:hidden text-white">
            <Link
              href="/landing"
              className="flex items-center gap-2 font-bold text-xl"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                <Zap className="h-5 w-5 text-white" />
              </div>
              Cohort Orbit
            </Link>
          </div>

          {/* Title */}
          <div className="text-center lg:text-left text-white">
            <h1 className="text-3xl font-bold">Create account</h1>
            <p className="text-sm text-white/60">
              Get started with your school dashboard
            </p>
          </div>

          <RegisterForm />
        </div>
      </div>
    </div>
  );
}
