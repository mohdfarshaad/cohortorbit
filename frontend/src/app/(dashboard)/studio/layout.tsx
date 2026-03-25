"use client";

import { AppSidebar } from "@/components/AppSidebar";
import Footer from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function InstructorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="flex min-h-screen w-full flex-col px-4">
        <Navbar />
        <div className="flex-1">
          {children}
        </div>
        <Footer />
      </main>
    </SidebarProvider>
  );
}
