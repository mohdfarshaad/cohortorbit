import cookieParser from "cookie-parser";
import express from "express";
import cors from "cors";
import authRouter from "./domains/auth/auth.routes.js";
import courseRouter from "./domains/course/course.routes.js";
import lessonRouter from "./domains/lesson/lesson.routes.js";
import enrollmentRouter from "./domains/enrollment/enrollment.routes.js";
import progressRouter from "./domains/progress/progress.routes.js";
import quizRouter from "./domains/quiz/quiz.router.js";
import userRouter from "./domains/user/user.routes.js";
import OrderRouter from "./domains/order/order.routes.js";
import BillingRouter from "./domains/billing/billing.routes.js";

const app = express();

const allowedOrigins = [
  "https://cohortorbit.zyverce.com",
  "http://localhost:3000",
  "exp://10.247.115.208:8081",
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1/orders/webhook", express.raw({ type: "application/json" }));

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/courses", courseRouter);
app.use("/api/v1/lessons", lessonRouter);
app.use("/api/v1/enrollments", enrollmentRouter);
app.use("/api/v1/progress", progressRouter);
app.use("/api/v1/orders", OrderRouter);
app.use("/api/v1/billing", BillingRouter);
app.use("/api/v1/quiz", quizRouter);

export default app;
1;
