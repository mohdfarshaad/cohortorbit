"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, LockKeyhole, MessageCircle } from "lucide-react";

import { CommunityFeed } from "@/components/community/CommunityFeed";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import useCommunity from "@/hooks/useCommunity";
import useCourses from "@/hooks/useCourses";
import useEnrollment from "@/hooks/useEnrollment";
import { Role } from "@/lib/types/user.types";
import { useAuth } from "@/providers/AuthProvider";

export default function CourseCommunityPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const { course, loading: courseLoading, fetchCourseBySlug } = useCourses();
  const { enrolledCourseIds, getStudentCourses } = useEnrollment();
  const {
    posts,
    loading,
    error,
    fetchCoursePosts,
    createPost,
    deletePost,
    toggleLike,
    addComment,
    deleteComment,
  } = useCommunity();

  useEffect(() => {
    if (slug) void fetchCourseBySlug(slug);
  }, [slug, fetchCourseBySlug]);

  useEffect(() => {
    if (user?.role === Role.STUDENT) void getStudentCourses();
  }, [user, getStudentCourses]);

  const selectedCourse = course?.slug === slug ? course : null;
  const isCourseInstructor =
    Boolean(user) && user?.id === selectedCourse?.instructorId;
  const isEnrolled = selectedCourse
    ? enrolledCourseIds.includes(selectedCourse.id)
    : false;
  const canParticipate = isCourseInstructor || isEnrolled;

  useEffect(() => {
    if (selectedCourse?.id && canParticipate) {
      void fetchCoursePosts(selectedCourse.id);
    }
  }, [selectedCourse?.id, canParticipate, fetchCoursePosts]);

  if (courseLoading && !selectedCourse) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <Card>
          <CardContent className="p-10 text-center text-sm text-muted-foreground">
            Loading community...
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!selectedCourse) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <Card>
          <CardContent className="space-y-4 py-12">
            <h1 className="text-2xl font-semibold">Course not found</h1>
            <Button asChild variant="outline">
              <Link href="/learn/catalog">
                <ArrowLeft className="mr-2 size-4" />
                All courses
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 md:py-12">
      <Button asChild variant="ghost" size="sm" className="-ml-3">
        <Link href={`/learn/courses/${selectedCourse.slug}`}>
          <ArrowLeft className="mr-2 size-4" />
          Course overview
        </Link>
      </Button>

      <header className="space-y-2">
        <p className="flex items-center gap-2 text-sm font-medium text-primary">
          <MessageCircle className="size-4" />
          Community
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          {selectedCourse.title}
        </h1>
        <p className="text-muted-foreground">
          Ask questions, share progress, and learn alongside other students.
        </p>
      </header>

      {!canParticipate ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <LockKeyhole className="size-9 text-muted-foreground" />
            <h2 className="text-lg font-semibold">
              Join this course to access the community
            </h2>
            <p className="max-w-md text-sm text-muted-foreground">
              Course communities are available to enrolled students and the
              course instructor.
            </p>
            <Button asChild>
              <Link href={`/learn/catalog/${selectedCourse.slug}`}>
                View course
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <CommunityFeed
          posts={posts}
          currentUserId={user?.id}
          currentUserRole={user?.role}
          instructorId={selectedCourse.instructorId}
          loading={loading}
          error={error}
          showComposer
          onCreatePost={(content) =>
            createPost(selectedCourse.id, { content })
          }
          onDeletePost={deletePost}
          onToggleLike={toggleLike}
          onAddComment={(postId, content) =>
            addComment(postId, { content })
          }
          onDeleteComment={deleteComment}
        />
      )}
    </div>
  );
}
