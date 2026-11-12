"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

import {
  ArrowLeft,
  Edit,
  Plus,
  Trash2,
  BookOpen,
  Clock,
  PlayCircle,
  IndianRupee,
  ChevronDown,
} from "lucide-react";

import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import UploadMediaDialog from "@/components/lesson/UploadMediaDialog";
import LessonCreateEditDialog from "@/components/lesson/LessonCreateEditDialog";
import { LessonItem } from "@/components/lesson/LessonItem";
import { PublishSwitch } from "@/components/course/PublishSwitch";
import PublishBadge from "@/components/course/PublishBadge";

import useCourses from "@/hooks/useCourses";
import useLessons from "@/hooks/useLessons";
import QuizCreateEditDialog from "@/components/QuizCreateEditDialog";
import useQuiz from "@/hooks/useQuiz";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Lesson } from "@/lib/types/lesson.types";
import { Quiz } from "@/lib/types/quiz.types";
import { CreateLessonDTO, UpdateLessonDTO } from "@/lib/schemas/lesson.schema";
import { CreateQuizDTO } from "@/lib/schemas/quiz.schema";

function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const {
    loading: courseLoading,
    course,
    publishCourse,
    deleteCourse,
    fetchCourseBySlug,
  } = useCourses();

  const {
    lessons,
    lesson,
    fetchLessonsByCourseId,
    uploadLessonVideo,
    createLesson,
    updateLesson,
    deleteLesson,
    loading: lessonLoading,
  } = useLessons();

  const { courseQuiz, getQuizByCourse, createQuiz, updateQuiz, deleteQuiz } =
    useQuiz();

  const [isDeleteCourseModalOpen, setIsDeleteCourseModalOpen] = useState(false);
  const [isDeleteLessonModalOpen, setIsDeleteLessonModalOpen] = useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isLessonDialogOpen, setIsLessonDialogOpen] = useState(false);
  const [isQuizDialogOpen, setIsQuizDialogOpen] = useState(false);
  const [isDeleteQuizModalOpen, setIsDeleteQuizModalOpen] = useState(false);

  const [lessonToDelete, setLessonToDelete] = useState<Lesson | null>(null);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
  const [quizToDelete, setQuizToDelete] = useState<Quiz | null>(null);

  const [lessonsOpen, setLessonsOpen] = useState(true);
  const [quizOpen, setQuizOpen] = useState(false);

  useEffect(() => {
    if (slug) {
      fetchCourseBySlug(slug);
    }
  }, [slug, fetchCourseBySlug]);

  useEffect(() => {
    if (course?.id) {
      fetchLessonsByCourseId(course.id);
      getQuizByCourse(course.id);
    }
  }, [course?.id, fetchLessonsByCourseId, getQuizByCourse]);

  const handleBack = () => router.push("/studio/courses");

  const handleEditCourse = () =>
    router.push(`/studio/courses/${course?.slug}/edit`);

  const sortedLessons = lessons?.sort((a, b) => a.order - b.order) || [];

  const nextOrder =
    sortedLessons.length > 0
      ? Math.max(...sortedLessons.map((l) => l.order)) + 1
      : 1;

  const currentOrders = sortedLessons.map((l) => l.order);

  const handleToggle = async (checked: boolean) => {
    if (!course) return;

    await publishCourse(course.id, checked);
    await fetchCourseBySlug(slug);

    toast.success(
      checked ? `${course.title} published` : `${course.title} unpublished`,
    );
  };

  const handleDeleteCourse = async () => {
    if (!course) return;

    try {
      await deleteCourse(course.id);
      toast.success("Course deleted successfully");
      router.push("/studio/courses");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete course",
      );
    } finally {
      setIsDeleteCourseModalOpen(false);
    }
  };

  const handleAddLesson = async (data: CreateLessonDTO) => {
    if (!course) return;

    const res = await createLesson(course.id, data);

    if (res) {
      toast.success("Lesson added successfully");
      setIsLessonDialogOpen(false);
      await fetchLessonsByCourseId(course.id);
    }
  };

  const handleEditLesson = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setIsLessonDialogOpen(true);
  };

  const handleUpdateLesson = async (data: UpdateLessonDTO) => {
    if (!editingLesson || !course) return;

    const res = await updateLesson(editingLesson.id, data);

    if (res) {
      toast.success("Lesson updated successfully");
      setEditingLesson(null);
      setIsLessonDialogOpen(false);
      await fetchLessonsByCourseId(course.id);
    }
  };

  const handleDeleteLessonClick = (lesson: Lesson) => {
    setLessonToDelete(lesson);
    setIsDeleteLessonModalOpen(true);
  };

  const handleDeleteLessonConfirm = async () => {
    if (!lessonToDelete || !course) return;

    const success = await deleteLesson(lessonToDelete.id);

    if (success) {
      toast.success("Lesson deleted successfully");
      await fetchLessonsByCourseId(course.id);
    }

    setIsDeleteLessonModalOpen(false);
    setLessonToDelete(null);
  };

  const handleOpenUploadDialog = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setIsUploadDialogOpen(true);
  };

  const handleUploadLessonVideo = async (lessonId: string, file: File) => {
    if (!course) return;

    const formData = new FormData();
    formData.append("video", file);

    await uploadLessonVideo(lessonId, formData);

    toast.success("Video uploaded successfully");

    await fetchLessonsByCourseId(course.id);
  };

  const handleCreateQuiz = async (dto: CreateQuizDTO) => {
    if (!dto || !course) return;

    const res = await createQuiz(dto);

    if (res) {
      toast.success("Quiz created successfullly");
      setIsQuizDialogOpen(false);
      await getQuizByCourse(course.id);
    }
  };

  const handleEditQuiz = (quiz: Quiz) => {
    setEditingQuiz(quiz);
    setIsQuizDialogOpen(true);
  };

  const handleUpdateQuiz = async (data: CreateQuizDTO) => {
    if (!editingQuiz || !course) return;

    const res = await updateQuiz(editingQuiz.id, data);
    if (res) {
      toast.success("Quiz updated successfully");
      setEditingQuiz(null);
      setIsQuizDialogOpen(false);
      await getQuizByCourse(course.id);
    }
  };

  const handleDeleteQuizClick = (quiz: Quiz) => {
    setQuizToDelete(quiz);
    setIsDeleteQuizModalOpen(true);
  };

  const handleDeleteQuizConfirm = async () => {
    if (!quizToDelete || !course) return;

    const success = await deleteQuiz(quizToDelete.id);
    if (success) {
      toast.success("Quiz deleted successfully");
      await getQuizByCourse(course.id);
    }
    setIsDeleteQuizModalOpen(false);
    setQuizToDelete(null);
  };

  if (courseLoading) {
    return <CourseDetailSkeleton />;
  }

  if (!course) {
    return (
      <div className="container mx-auto max-w-6xl px-4 py-8 text-center">
        <h2 className="text-xl text-muted-foreground">Course not found</h2>
        <Button className="mt-4" onClick={handleBack}>
          Back to Courses
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl px-4 py-6 space-y-4">
      {/* Back */}
      <Button variant="ghost" onClick={handleBack} className="gap-2">
        <ArrowLeft className="h-4 w-4" />
        Back to Courses
      </Button>

      {/* Course Overview */}
      <Card className="overflow-hidden">
        <div className="flex flex-col md:flex-row">
          <div className="relative w-full md:w-80 h-48 md:h-auto bg-muted">
            {course.thumbnailUrl ? (
              <Image
                src={course.thumbnailUrl}
                alt={course.title}
                fill
                className="object-cover"
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <BookOpen className="h-12 w-12 text-muted-foreground/40" />
              </div>
            )}
          </div>

          <div className="flex-1 p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-2xl">{course.title}</CardTitle>

                <CardDescription className="mt-2 whitespace-pre-line">
                  {course.description}
                </CardDescription>
              </div>

              <PublishBadge
                title={course.isPublished ? "Published" : "Draft"}
                isPublish={course.isPublished}
              />
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              {sortedLessons.length} lessons
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <IndianRupee className="h-4 w-4" />
              {course.price === 0 ? "Free" : course.price}
            </div>
          </div>
        </div>
      </Card>

      {/* Actions */}
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
          <div className="flex gap-3">
            <Button onClick={handleEditCourse} className="gap-2">
              <Edit className="h-4 w-4" />
              Edit Course
            </Button>

            <Button
              variant="outline"
              onClick={() => setIsLessonDialogOpen(true)}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Lesson
            </Button>
            <Button
              variant="outline"
              onClick={() => setIsQuizDialogOpen(true)}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Create Quiz
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <PublishSwitch
              initialPublish={course.isPublished}
              handleToggle={handleToggle}
            />

            <Button
              variant="destructive"
              onClick={() => setIsDeleteCourseModalOpen(true)}
              className="gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Lessons */}
      {lessonLoading ? (
        <Skeleton className="h-24 w-full" />
      ) : sortedLessons.length === 0 ? (
        <div className="text-center py-12 border rounded-lg">
          <PlayCircle className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground mb-4">No lessons yet</p>

          <Button onClick={() => setIsLessonDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Lesson
          </Button>
        </div>
      ) : (
        <Collapsible open={lessonsOpen} onOpenChange={setLessonsOpen}>
          <div className="flex items-center justify-between">
            <CollapsibleTrigger className="flex items-center gap-2">
              <ChevronDown
                className={`h-4 w-4 transition-transform ${
                  lessonsOpen ? "rotate-180" : ""
                }`}
              />
              <h2 className="text-xl font-semibold">Lessons</h2>
            </CollapsibleTrigger>

            <span className="text-sm text-muted-foreground">
              {sortedLessons.length} lessons
            </span>
          </div>

          <Separator className="my-3" />

          <CollapsibleContent className="space-y-3">
            {sortedLessons.map((lesson) => (
              <LessonItem
                key={lesson.id}
                id={lesson.id}
                title={lesson.title}
                description={lesson.description}
                order={lesson.order}
                videoUrl={lesson.videoUrl}
                actions={
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenUploadDialog(lesson.id)}
                    >
                      {lesson.videoUrl ? "Replace Video" : "Upload Video"}
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditLesson(lesson)}
                    >
                      Edit
                    </Button>

                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteLessonClick(lesson)}
                    >
                      Delete
                    </Button>
                  </>
                }
              />
            ))}
          </CollapsibleContent>
        </Collapsible>
      )}

      {/* Quiz Section */}
      <Collapsible open={quizOpen} onOpenChange={setQuizOpen}>
        <div className="flex items-center justify-between">
          <CollapsibleTrigger className="flex items-center gap-2">
            <ChevronDown
              className={`h-4 w-4 transition-transform ${
                quizOpen ? "rotate-180" : ""
              }`}
            />
            <h2 className="text-xl font-semibold">Quiz</h2>
          </CollapsibleTrigger>

          <span className="text-sm text-muted-foreground">
            {courseQuiz.length} Questions
          </span>
        </div>

        <Separator className="my-3" />

        <CollapsibleContent className="space-y-3">
          {courseQuiz.length === 0 ? (
            <div className="text-center py-10 border rounded-lg">
              <p className="text-muted-foreground mb-3">No quiz created</p>

              <Button onClick={() => setIsQuizDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Quiz
              </Button>
            </div>
          ) : (
            courseQuiz.map((quiz) => (
              <Card key={quiz.id}>
                <CardContent className="p-4 space-y-3">
                  <p className="font-medium">{quiz.question}</p>

                  <div className="grid gap-2">
                    {quiz.options.map((opt: string, index: number) => (
                      <div
                        key={index}
                        className={`text-sm px-3 py-2 rounded-md border ${
                          opt === quiz.answer
                            ? "bg-green-50 border-green-300 text-black"
                            : "bg-muted"
                        }`}
                      >
                        {opt}
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditQuiz(quiz)}
                    >
                      Edit
                    </Button>

                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteQuizClick(quiz)}
                    >
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </CollapsibleContent>
      </Collapsible>

      {/* Lesson Dialog */}
      <LessonCreateEditDialog
        mode={editingLesson ? "edit" : "create"}
        open={isLessonDialogOpen}
        lesson={lesson || undefined}
        defaultOrder={nextOrder}
        existingOrders={currentOrders}
        onOpenChange={() => {
          setIsLessonDialogOpen(false);
          setEditingLesson(null);
        }}
        onSubmit={editingLesson ? handleUpdateLesson : handleAddLesson}
      />

      {/* Upload Dialog */}
      {selectedLessonId && (
        <UploadMediaDialog
          open={isUploadDialogOpen}
          lessonId={selectedLessonId}
          onOpenChange={setIsUploadDialogOpen}
          type="video"
          onConfirm={handleUploadLessonVideo}
        />
      )}

      {/* Quiz Dialog */}
      <QuizCreateEditDialog
        mode={editingQuiz ? "edit" : "create"}
        open={isQuizDialogOpen}
        courseId={course.id}
        quiz={editingQuiz || undefined}
        onOpenChange={() => {
          setIsQuizDialogOpen(false);
          setEditingQuiz(null);
        }}
        onSubmit={editingQuiz ? handleUpdateQuiz : handleCreateQuiz}
      />

      {/* Delete Dialogs */}
      <DeleteConfirmDialog
        open={isDeleteCourseModalOpen}
        onOpenChange={setIsDeleteCourseModalOpen}
        onConfirm={handleDeleteCourse}
        title="Delete Course"
        description="This will permanently remove the course and its lessons."
      />

      <DeleteConfirmDialog
        open={isDeleteLessonModalOpen}
        onOpenChange={setIsDeleteLessonModalOpen}
        onConfirm={handleDeleteLessonConfirm}
        title="Delete Lesson"
        description={`Delete "${lessonToDelete?.title}"?`}
      />
      <DeleteConfirmDialog
        open={isDeleteQuizModalOpen}
        onOpenChange={setIsDeleteQuizModalOpen}
        onConfirm={handleDeleteQuizConfirm}
        title="Delete Quiz Question"
        description={`Are you sure you want to delete this question?`}
      />
    </div>
  );
}

export default CourseDetailPage;

function LessonItemSkeleton() {
  return (
    <div className="border rounded-lg p-4 space-y-3">
      <div className="h-5 w-1/2 bg-muted rounded" />
      <div className="h-4 w-full bg-muted rounded" />

      <div className="flex gap-2">
        <div className="h-8 w-28 bg-muted rounded" />
        <div className="h-8 w-16 bg-muted rounded" />
        <div className="h-8 w-16 bg-muted rounded" />
      </div>
    </div>
  );
}

function QuizItemSkeleton() {
  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="h-5 w-3/4 bg-muted rounded" />

        <div className="space-y-2">
          <div className="h-4 w-full bg-muted rounded" />
          <div className="h-4 w-full bg-muted rounded" />
          <div className="h-4 w-full bg-muted rounded" />
        </div>

        <div className="flex gap-2 pt-2">
          <div className="h-8 w-16 bg-muted rounded" />
          <div className="h-8 w-16 bg-muted rounded" />
        </div>
      </CardContent>
    </Card>
  );
}

export function CourseDetailSkeleton() {
  return (
    <div className="container mx-auto max-w-6xl px-4 py-6 space-y-6 animate-pulse">
      {/* Back Button */}
      <div className="h-8 w-40 bg-muted rounded" />

      {/* Course Overview */}
      <Card className="overflow-hidden">
        <div className="flex flex-col md:flex-row">
          {/* Image */}
          <div className="w-full md:w-80 h-48 bg-muted" />

          {/* Content */}
          <div className="flex-1 p-6 space-y-4">
            <div className="flex justify-between">
              <div className="space-y-2 w-full">
                <div className="h-6 w-2/3 bg-muted rounded" />
                <div className="h-4 w-full bg-muted rounded" />
                <div className="h-4 w-5/6 bg-muted rounded" />
              </div>

              <div className="h-6 w-20 bg-muted rounded" />
            </div>

            <div className="h-4 w-32 bg-muted rounded" />
            <div className="h-4 w-24 bg-muted rounded" />
          </div>
        </div>
      </Card>

      {/* Actions */}
      <Card>
        <CardContent className="flex flex-wrap justify-between gap-4 p-4">
          <div className="flex gap-3">
            <div className="h-10 w-32 bg-muted rounded" />
            <div className="h-10 w-32 bg-muted rounded" />
            <div className="h-10 w-32 bg-muted rounded" />
          </div>

          <div className="flex gap-3">
            <div className="h-8 w-20 bg-muted rounded" />
            <div className="h-10 w-28 bg-muted rounded" />
          </div>
        </CardContent>
      </Card>

      {/* Lessons Section */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <div className="h-6 w-32 bg-muted rounded" />
          <div className="h-4 w-20 bg-muted rounded" />
        </div>

        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <LessonItemSkeleton key={i} />
          ))}
        </div>
      </div>

      {/* Quiz Section */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <div className="h-6 w-24 bg-muted rounded" />
          <div className="h-4 w-20 bg-muted rounded" />
        </div>

        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <QuizItemSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
