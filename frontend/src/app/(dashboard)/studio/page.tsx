"use client";

import { useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  Users,
  Clock,
  TrendingUp,
  ArrowUpRight,
  Plus,
  LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import useCourses from "@/hooks/useCourses";
import useEnrollment from "@/hooks/useEnrollment";
import { NavbarSkeleton } from "@/components/Navbar";
import DashboardSkeleton from "@/components/DashboardSkelton";

interface StatCardProps {
  label: string;
  value: string;
  Icon: LucideIcon;
  description?: string;
  trend?: string;
  onClick?: () => void;
}

function StatCard({
  label,
  value,
  Icon,
  description,
  trend,
  onClick,
}: StatCardProps) {
  return (
    <Card onClick={onClick}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <Icon className="h-5 w-5" />
          </div>
          {trend && (
            <Badge
              variant="outline"
              className="text-green-600 border-green-200 bg-green-50"
            >
              {trend}
            </Badge>
          )}
        </div>

        <div className="mt-4">
          <h2 className="text-3xl font-bold">{value}</h2>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
        </div>

        {description && (
          <p className="text-xs text-muted-foreground mt-2">{description}</p>
        )}
      </CardContent>
    </Card>
  );
}

export default function InstructorPage() {
  const {
    courses,
    fetchInstructorCourses,
    loading: coursesLoading,
  } = useCourses();

  const {
    getTotalEnrollments,
    instructorEnrollments,
    loading: studentsLoading,
  } = useEnrollment();

  useEffect(() => {
    fetchInstructorCourses();
    getTotalEnrollments();
  }, [fetchInstructorCourses, getTotalEnrollments]);

  const router = useRouter();

  const totalCourses = courses?.length ?? 0;

  const publishedCourses = useMemo(
    () => courses?.filter((c) => c.isPublished)?.length ?? 0,
    [courses],
  );

  const draftCourses = totalCourses - publishedCourses;

  const totalStudents = instructorEnrollments?.length ?? 0;

  const totalEnrollments = instructorEnrollments?.length;

  const recentCourses = useMemo(() => {
    return [...(courses ?? [])]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 5);
  }, [courses]);

  if (coursesLoading || studentsLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-8 pb-8">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-3xl  p-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Welcome back 👋</h1>
            <div className="flex gap-3 pt-4">
              <Button onClick={() => router.push("/studio/courses/new")}>
                <Plus className="mr-2 h-4 w-4" />
                Create Course
              </Button>
              <Button
                variant="outline"
                className="border-slate-700 "
                onClick={() => router.push("/studio/enrollment/")}
              >
                View Enrollments
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-6 md:grid-cols-3">
        <StatCard
          value={totalCourses.toString()}
          label="Total Courses"
          onClick={() => router.push("instructor/courses")}
          Icon={BookOpen}
          description={`${draftCourses} draft courses`}
        />

        <StatCard
          value={totalStudents.toString()}
          label="Total Students"
          onClick={() => router.push("instructor/students")}
          Icon={Users}
          description="Across all your courses"
        />

        <StatCard
          value={totalEnrollments.toString()}
          label="Total Enrollments"
          Icon={Clock}
          description="Combined course enrollments"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Courses */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Courses</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("instructor/courses")}
            >
              View All <ArrowUpRight className="ml-2 h-4 w-4" />
            </Button>
          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              {recentCourses.length === 0 ? (
                <div className="text-sm text-muted-foreground">
                  No courses created yet.
                </div>
              ) : (
                recentCourses.map((course) => (
                  <div
                    key={course.id}
                    className="flex items-center justify-between p-3 rounded-lg border bg-slate-50/50"
                  >
                    <div>
                      <div className="font-medium text-sm">{course.title}</div>
                      <div className="text-xs text-muted-foreground">
                        <div className="text-xs text-muted-foreground">
                          {course.enrollments?.length ?? 0} students enrolled
                        </div>
                      </div>
                    </div>

                    <Badge
                      variant={course.isPublished ? "default" : "secondary"}
                    >
                      {course.isPublished ? "Published" : "Draft"}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Enrollment Activity (Basic Visualization) */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Enrollment Distribution
            </CardTitle>
          </CardHeader>

          <CardContent className="h-60 flex items-end gap-2 justify-between px-6">
            {recentCourses.map((course) => {
              const count = course.enrollments?.length ?? 0;
              const height =
                totalEnrollments > 0 ? (count / totalEnrollments) * 100 : 5;

              return (
                <div
                  key={course.id}
                  className="w-full bg-primary/20 rounded-t-sm hover:bg-primary/40 transition-colors"
                  style={{ height: `${height}%` }}
                  title={`${course.title}: ${count}`}
                />
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
