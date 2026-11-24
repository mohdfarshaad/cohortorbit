"use client";

import Footer from "@/components/common/Footer";
import { StudentNavbar } from "@/components/learn/StudentNavbar";
import { usePathname } from "next/navigation";
import React from "react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLearningPlayer = pathname.includes("/lessons");

  return (
    <div className="min-h-screen flex flex-col">
      {!isLearningPlayer && <StudentNavbar />}
      <main className="flex-1">{children}</main>
      {!isLearningPlayer && <Footer />}
    </div>
  );
}
