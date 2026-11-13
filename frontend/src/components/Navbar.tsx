"use client";

import { useAuth } from "@/providers/AuthProvider";
import { Role } from "@/lib/types/user.types";
import { StudentNavbar } from "./StudentNavbar";
import { InstructorNavbar } from "./InstructorNavbar";
import { NavbarSkeleton } from "./NavbarSkelton";

export function Navbar() {
  const { loading, user } = useAuth();

  if (loading) {
    return <NavbarSkeleton />;
  }

  if (!user) {
    return <StudentNavbar />;
  }

  if (user.role === Role.INSTRUCTOR) {
    return <InstructorNavbar />;
  }

  return <StudentNavbar />;
}
