"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogFooter,
  DialogHeader,
} from "@/components/ui/dialog";
import { Label } from "@radix-ui/react-label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Quiz } from "@/lib/types/quiz.types";
import { CreateQuizDTO } from "@/lib/schemas/quiz.schema";

interface QuizCreateEditDialogProps {
  courseId: string;
  moduleId?: string | null;
  open: boolean;
  mode: "create" | "edit";
  quiz?: Quiz;
  isSubmitting?: boolean;
  onSubmit: (data: CreateQuizDTO) => Promise<void>;
  onOpenChange: (open: boolean) => void;
}

function QuizCreateEditDialog({
  courseId,
  moduleId,
  open,
  mode,
  quiz,
  isSubmitting = false,
  onSubmit,
  onOpenChange,
}: QuizCreateEditDialogProps) {
  const initialData = React.useMemo(
    () => ({
      moduleId: quiz?.moduleId ?? moduleId ?? null,
      question: quiz?.question ?? "",
      options: quiz?.options ?? ["", "", "", ""],
      answer: quiz?.answer ?? "",
    }),
    [quiz, moduleId],
  );

  const [formData, setFormData] = useState(initialData);

  useEffect(() => {
    setFormData(initialData);
  }, [initialData]);

  const handleQuestionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      question: e.target.value,
    }));
  };

  const handleOptionChange = (index: number, value: string) => {
    const updatedOptions = [...formData.options];
    updatedOptions[index] = value;

    setFormData((prev) => ({
      ...prev,
      options: updatedOptions,
    }));
  };

  const handleAnswerChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      answer: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.question.trim()) {
      toast.error("Question is required");
      return;
    }

    if (formData.options.some((opt) => !opt.trim())) {
      toast.error("All options must be filled");
      return;
    }

    if (!formData.answer.trim()) {
      toast.error("Answer must be selected");
      return;
    }

    await onSubmit({
      courseId,
      moduleId: formData.moduleId,
      question: formData.question,
      options: formData.options,
      answer: formData.answer,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {mode === "create"
                ? "Create Quiz Question"
                : "Edit Quiz Question"}
            </DialogTitle>
            <DialogDescription>
              Add a question and choose the correct answer.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Question */}
            <div className="grid gap-2">
              <Label>Question</Label>
              <Input
                value={formData.question}
                onChange={handleQuestionChange}
                placeholder="Enter quiz question"
              />
            </div>

            {/* Options */}
            <div className="grid gap-3">
              <Label>Options</Label>

              {formData.options.map((option, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <Input
                    value={option}
                    placeholder={`Option ${index + 1}`}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                  />

                  <input
                    type="radio"
                    name="answer"
                    checked={formData.answer === option}
                    onChange={() => handleAnswerChange(option)}
                  />
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save Quiz"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default QuizCreateEditDialog;
