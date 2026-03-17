import { Course } from "../course/course.types.js";
import { Order } from "../order/order.types.js";
import { User } from "../user/user.types.js";

export interface Enrollment {
  id?: string;
  userId: string;
  courseId: string;
  enrolledAt: Date;
  user?: User;
  course?: Course;
  order?: Order;
}
