"use client";

import Breadcrumbs from "@/components/Breadcrumps";
import Footer from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { usePathname } from "next/navigation";
import React from "react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const currentPath = usePathname();
  const hideBreadcrumbs =
    currentPath === "/learn" ||
    currentPath === "/learn/settings" ||
    (currentPath.startsWith("/learn/courses/") &&
      currentPath.includes("/lessons"));

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      {!hideBreadcrumbs && (
        <div className="flex pl-10 p-4 bg-background">
          <Breadcrumbs />
        </div>
      )}
      <main className="flex-1 p-4 sm:p-8 pt-0">
  {children}
</main>
      <Footer />
    </div>
  );
}
