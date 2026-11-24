"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { AppSidebar } from "@/components/creator/AppSidebar";
import { InstructorNavbar } from "@/components/creator/InstructorNavbar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";

export default function InstructorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    if (!user || user.role !== Role.INSTRUCTOR) {
      router.replace(`/login?next=${encodeURIComponent("/studio")}`);
    }
  }, [loading, user, router]);

  if (loading || !user || user.role !== Role.INSTRUCTOR) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Checking instructor access...
      </div>
    );
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="flex min-h-screen w-full flex-col">
        <InstructorNavbar />
        <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
          {children}
        </div>
      </main>
    </SidebarProvider>
  );
}
