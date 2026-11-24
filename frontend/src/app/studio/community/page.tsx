"use client";

import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";

import { CommunityFeed } from "@/components/community/CommunityFeed";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import useCommunity from "@/hooks/useCommunity";
import useCourses from "@/hooks/useCourses";
import { useAuth } from "@/providers/AuthProvider";

export default function StudioCommunityPage() {
  const { user } = useAuth();
  const { courses, fetchInstructorCourses } = useCourses();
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
  const [courseId, setCourseId] = useState("");

  useEffect(() => {
    void fetchInstructorCourses();
  }, [fetchInstructorCourses]);

  useEffect(() => {
    if (!courseId && courses.length > 0) {
      setCourseId(courses[0].id);
    }
  }, [courses, courseId]);

  useEffect(() => {
    if (courseId) void fetchCoursePosts(courseId);
  }, [courseId, fetchCoursePosts]);

  return (
    <div className="container mx-auto max-w-5xl space-y-6 px-4 py-8">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">Community</h1>
        <p className="text-muted-foreground">
          Post announcements, answer questions, and moderate your course
          community.
        </p>

        <div className="max-w-sm">
          <Select value={courseId} onValueChange={setCourseId}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Choose a course" />
            </SelectTrigger>
            <SelectContent>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id}>
                  {course.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </header>

      {courses.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-2 py-14 text-center">
            <MessageCircle className="size-9 text-muted-foreground" />
            <h2 className="text-lg font-semibold">Create a course first</h2>
            <p className="text-sm text-muted-foreground">
              Each course gets its own community feed.
            </p>
          </CardContent>
        </Card>
      ) : (
        <CommunityFeed
          posts={posts}
          currentUserId={user?.id}
          currentUserRole={user?.role}
          instructorId={user?.id}
          loading={loading}
          error={error}
          showComposer
          onCreatePost={(content) =>
            courseId
              ? createPost(courseId, { content })
              : Promise.resolve(null)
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
