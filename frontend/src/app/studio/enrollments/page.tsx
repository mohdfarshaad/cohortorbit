"use client";

import { useState, useEffect, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import useEnrollment from "@/hooks/useEnrollment";
import { useAuth } from "@/providers/AuthProvider";
import { useRouter } from "next/navigation";

export default function EnrollmentManagementPage() {
  const { user } = useAuth();
  const router = useRouter();

  const {
    studentEnrollments,
    getTotalEnrollments,
    loading: enrollmentLoading,
  } = useEnrollment();

  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }
    getTotalEnrollments();
  }, [user, getTotalEnrollments, router]);

  const filteredEnrollments = useMemo(() => {
    const enrollments = studentEnrollments || [];
    if (!search) return enrollments;

    const query = search.toLowerCase();
    return enrollments.filter(
      (e) =>
        e.user?.fullName?.toLowerCase().includes(query) ||
        e.user?.email?.toLowerCase().includes(query) ||
        e.course?.title?.toLowerCase().includes(query),
    );
  }, [search, studentEnrollments]);

  if (enrollmentLoading) {
    return (
      <div className="container mx-auto max-w-6xl px-4 py-8">
        <Skeleton className="h-8 w-48 mb-6" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-full" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-40 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-3">
            Enrollment Management
          </h1>
          <p className="text-muted-foreground mb-3">
            View and manage student course enrollments.
          </p>
        </div>

        <input
          type="text"
          placeholder="Search by student, email, or course..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-md px-3 py-2 w-full md:w-80"
        />
      </div>

      {/* Table */}
      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Course</TableHead>
              <TableHead>Score</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Eligible</TableHead>
              <TableHead>Enrolled At</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredEnrollments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-10">
                  No enrolled students found.
                </TableCell>
              </TableRow>
            ) : (
              filteredEnrollments.map((enrollment) => {
                const quiz = enrollment.quiz;
                const score = quiz?.score;
                const passed = quiz?.passed;

                return (
                  <TableRow key={enrollment.id}>
                    <TableCell>
                      {enrollment.user?.fullName || enrollment.userId}
                    </TableCell>

                    <TableCell>{enrollment.user?.email || "—"}</TableCell>

                    <TableCell>
                      <Badge variant="secondary">
                        {enrollment.course?.title || enrollment.courseId}
                      </Badge>
                    </TableCell>

                    {/* SCORE */}
                    <TableCell>{score != null ? `${score}%` : "—"}</TableCell>

                    {/* STATUS */}
                    <TableCell>
                      {passed ? (
                        <Badge className="bg-green-500">Passed</Badge>
                      ) : score != null ? (
                        <Badge variant="destructive">Failed</Badge>
                      ) : (
                        <Badge variant="outline">Not Attempted</Badge>
                      )}
                    </TableCell>

                    {/* ELIGIBILITY */}
                    <TableCell>
                      {passed ? (
                        <Badge className="bg-blue-500">Eligible</Badge>
                      ) : (
                        <Badge variant="outline">Not Eligible</Badge>
                      )}
                    </TableCell>

                    <TableCell>
                      {enrollment.enrolledAt
                        ? new Date(enrollment.enrolledAt).toLocaleDateString()
                        : "—"}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
