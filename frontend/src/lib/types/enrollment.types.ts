import { Course } from "./course.types.js";
import { Order } from "./order.types.js";
import { Quiz, QuizAttempt } from "./quiz.types.js";
import { User } from "./user.types.js";

export interface Enrollment {
  id?: string;
  userId: string;
  courseId: string;
  enrolledAt: Date;
  user?: User;
  course?: Course;
  order?: Order;
  quiz?: QuizAttempt;
}
