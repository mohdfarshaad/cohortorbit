"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  GraduationCap,
  ArrowRight,
  Truck,
} from "lucide-react";
import useCourses from "@/hooks/useCourses";
import useQuiz from "@/hooks/useQuiz";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import Image from "next/image";
import useBilling from "@/hooks/useBilling";
import useEnrollment from "@/hooks/useEnrollment";
import { Role } from "@/lib/types/user.types";

function QuizPage() {
  const { user } = useAuth();
  const param = useParams();
  const slug = String(param.slug);
  const searchParams = useSearchParams();
  const moduleId = searchParams.get("moduleId") || undefined;
  const router = useRouter();
  const { getStudentCourses } = useEnrollment();

  const { loading: courseLoading, course, fetchCourseBySlug } = useCourses();
  const {
    loading: quizLoading,
    courseQuiz,
    getQuizByCourse,
    submitQuizAttempt,
    quizResult,
    getQuizResult,
    resetQuiz,
    canAttempt,
    checkCanAttemptQuiz,
    clearQuizResult,
  } = useQuiz();

  const { billingAddress, getBillingAddress } = useBilling();
  const [accessChecked, setAccessChecked] = useState(false);
  const [loadedQuizKey, setLoadedQuizKey] = useState<string | null>(null);

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<
    { questionId: string; answer: string }[]
  >([]);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    if (user.role !== Role.STUDENT) {
      router.replace("/learn");
      return;
    }

    let active = true;
    async function loadEnrolledCourse() {
      const studentCourses = await getStudentCourses();
      if (!active) return;

      if (!studentCourses?.some((item) => item.slug === slug)) {
        router.replace(`/learn/catalog/${slug}`);
        return;
      }

      const enrolledCourse = await fetchCourseBySlug(slug);
      if (!active || !enrolledCourse) return;

      await getBillingAddress();
      if (active) setAccessChecked(true);
    }

    void loadEnrolledCourse();
    return () => {
      active = false;
    };
  }, [
    user,
    slug,
    router,
    getStudentCourses,
    fetchCourseBySlug,
    getBillingAddress,
  ]);

  useEffect(() => {
    if (course?.id) {
      const requestKey = `${course.id}:${moduleId ?? "course"}`;
      let active = true;
      void Promise.resolve().then(async () => {
        clearQuizResult();
        await Promise.all([
          getQuizByCourse(course.id, moduleId),
          getQuizResult(course.id, moduleId),
          checkCanAttemptQuiz(course.id, moduleId),
        ]);
        if (active) setLoadedQuizKey(requestKey);
      });
      return () => {
        active = false;
      };
    }
  }, [
    course?.id,
    moduleId,
    getQuizByCourse,
    getQuizResult,
    checkCanAttemptQuiz,
    clearQuizResult,
  ]);

  const quizReady =
    Boolean(course?.id) &&
    loadedQuizKey === `${course?.id}:${moduleId ?? "course"}`;

  const handleRetry = () => {
    if (!course?.id) {
      return;
    }
    setCurrentQuestion(0);
    setAnswers([]);
    setSelected(null);
    if (resetQuiz) void resetQuiz(course.id, moduleId);
    router.refresh();
  };

  const handleNext = async () => {
    if (!selected) return;

    const newAnswers = [
      ...answers,
      { questionId: courseQuiz[currentQuestion].id, answer: selected },
    ];
    setAnswers(newAnswers);
    setSelected(null);

    if (currentQuestion + 1 < courseQuiz.length) {
      setCurrentQuestion((prev) => prev + 1);
    } else {
      if (!course?.id) return;
      await submitQuizAttempt({
        courseId: course.id,
        moduleId,
        answers: newAnswers,
      });
      await getQuizResult(course.id, moduleId);
    }
  };

  const loading = courseLoading || quizLoading;

  if (loading || !accessChecked || !quizReady || !courseQuiz) {
    return <QuizSkeleton />;
  }

  if (!courseQuiz.length) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-12 px-6 space-y-4">
        <Image
          src="/images/no-quiz.svg"
          width={220}
          height={220}
          alt="No quiz available"
          className="opacity-80"
        />

        <h3 className="text-lg font-semibold">No Quiz Available</h3>

        <p className="text-sm text-muted-foreground max-w-sm">
          {moduleId
            ? "This module does not have a quiz yet."
            : "This course does not have a legacy course quiz."}
        </p>
      </div>
    );
  }

  if (!course) {
    return <QuizSkeleton />;
  }

  if (quizResult) {
    const hasPassed = quizResult.score >= 70;

    return (
      <div className="max-w-xl mx-auto mt-10 p-4">
        <Card className="overflow-hidden">
          <div className={`h-2 ${hasPassed ? "bg-green-500" : "bg-red-500"}`} />
          <CardContent className="p-8 text-center space-y-6">
            {hasPassed ? (
              <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto" />
            ) : (
              <AlertCircle className="w-16 h-16 text-red-500 mx-auto" />
            )}

            <div>
              <h2 className="text-3xl font-bold">
                Quiz {hasPassed ? "Passed!" : "Failed"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Attempt {quizResult.attemptCount}
              </p>
              <p className="text-muted-foreground mt-2 font-medium text-lg">
                Your Score:
                <span className={hasPassed ? "text-green-600" : "text-red-600"}>
                  {quizResult.score}%
                </span>
              </p>
            </div>

            {hasPassed ? (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                  <p className="text-green-800 text-sm">
                    Congratulations! You have successfully mastered the course
                    material.
                  </p>
                </div>

                <Button
                  onClick={handleRetry}
                  variant="outline"
                  className="gap-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  Re-attempt Quiz
                </Button>

                <div className="text-center space-y-6 border-t pt-4 animate-in zoom-in duration-500">
                  {/* Certificate Success Image */}
                  <div className="relative group">
                    <div className="absolute -inset-1 bg-linear-to-r from-yellow-400 to-orange-500 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
                    <div className="relative bg-card border-2 border-primary/20 rounded-xl overflow-hidden shadow-2xl">
                      <div className="aspect-[1.414/1] relative bg-slate-50 flex flex-col items-center justify-center p-4">
                        <div className="absolute inset-0 opacity-10 flex items-center justify-center">
                          <GraduationCap className="w-40 h-40 text-primary rotate-12" />
                        </div>

                        <CheckCircle2 className="h-16 w-16 text-green-500 mb-2 drop-shadow-md" />
                        <h4 className="font-serif text-xl text-slate-800 border-b-2 border-primary/30 pb-1">
                          Certificate of Achievement
                        </h4>
                        <p className="text-[10px] uppercase tracking-widest text-slate-500 mt-2">
                          Awarded to
                        </p>
                        <p className="font-bold text-lg text-yellow-300">
                          {user?.fullName}
                        </p>
                        <p className="text-[8px] text-slate-400 mt-4 text-center px-8">
                          For successfully completing the course <br />{" "}
                          <strong>{course?.title}</strong>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-foreground">
                      Its on the way!
                    </h3>
                    <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
                      <Truck className="h-4 w-4" />
                      Sending to:{billingAddress?.address || "your college"}
                      <span className="font-medium text-foreground truncate max-w-50"></span>
                    </p>
                  </div>

                  <Button
                    variant="outline"
                    className="w-full group"
                    onClick={() =>
                      router.push(`/learn/courses/${course.slug}/lessons`)
                    }
                  >
                    Return to Course Dashboard
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-muted-foreground text-sm">
                  You need at least 70% score to pass this course and receive a
                  certificate.
                </p>
                <Button
                  onClick={handleRetry}
                  variant="outline"
                  className="gap-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  Re-attempt Quiz
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!canAttempt) {
    return (
      <div className="mx-auto mt-10 max-w-xl p-4">
        <Card>
          <CardContent className="space-y-4 p-8 text-center">
            <h2 className="text-xl font-semibold">Quiz locked</h2>
            <p className="text-sm text-muted-foreground">
              Complete every lesson in this {moduleId ? "module" : "course"} to
              unlock the quiz.
            </p>
            <Button
              variant="outline"
              onClick={() => router.push(`/learn/courses/${course.slug}/lessons`)}
            >
              Return to lessons
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const quiz = courseQuiz[currentQuestion];

  return (
    <div className="max-w-xl mx-auto mt-10 p-4">
      <Card className="shadow-xl">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              {moduleId ? "Module assessment" : "Course assessment"}
            </span>
            <span className="text-xs text-muted-foreground">
              Question {currentQuestion + 1} of {courseQuiz.length}
            </span>
          </div>
          <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-primary h-full transition-all duration-300"
              style={{
                width: `${((currentQuestion + 1) / courseQuiz.length) * 100}%`,
              }}
            />
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <h3 className="text-xl font-bold leading-tight">{quiz.question}</h3>

          <div className="grid gap-3">
            {quiz.options.map((opt: string, index: number) => (
              <button
                key={index}
                onClick={() => setSelected(opt)}
                className={`text-left px-4 py-4 border-2 rounded-xl transition-all duration-200
                ${
                  selected === opt
                    ? "border-primary bg-primary/5 ring-1 ring-primary shadow-sm"
                    : "hover:border-muted-foreground/30 hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] 
                        ${selected === opt ? "bg-primary border-primary text-white" : "border-muted-foreground"}`}
                  >
                    {String.fromCharCode(65 + index)}
                  </div>
                  {opt}
                </div>
              </button>
            ))}
          </div>

          <Button
            onClick={handleNext}
            disabled={!selected}
            size="lg"
            className="w-full text-md font-semibold h-12"
          >
            {currentQuestion + 1 === courseQuiz.length
              ? "Submit Final Answers"
              : "Save & Next"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default function QuizPageWithSearchParams() {
  return (
    <Suspense fallback={<QuizSkeleton />}>
      <QuizPage />
    </Suspense>
  );
}

export function QuizSkeleton() {
  return (
    <div className="max-w-xl mx-auto mt-10 p-4 animate-pulse">
      <Card>
        <CardHeader>
          <div className="h-4 w-32 bg-muted rounded mb-2" />
          <div className="h-1.5 w-full bg-muted rounded" />
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="h-6 w-3/4 bg-muted rounded" />

          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-12 w-full bg-muted rounded-xl" />
            ))}
          </div>

          <div className="h-12 w-full bg-muted rounded" />
        </CardContent>
      </Card>
    </div>
  );
}
