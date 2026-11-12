"use client";

import Footer from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { usePathname } from "next/navigation";
import React from "react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLearningPlayer = pathname.includes("/lessons");

  return (
    <div className="min-h-screen flex flex-col">
      {!isLearningPlayer && <Navbar />}
      <main className="flex-1">{children}</main>
      {!isLearningPlayer && <Footer />}
    </div>
  );
}
