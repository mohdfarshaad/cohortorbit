import bcrypt from "bcryptjs";
import { PrismaClient } from "./generated/client";
import { Role } from "./generated/enums";

const prisma = new PrismaClient();

const passwordHash = await bcrypt.hash("bl9saW1pdD0xJmNvbm5lY3Rfd", 10);

async function main() {
  const instructor1 = await prisma.user.upsert({
    where: { email: "farseenahmedkk@gmail.com" },
    update: {},
    create: {
      fullName: "Farseen Ahamed",
      email: "farseenahmedkk@gmail.com",
      hashedPassword: passwordHash,
      role: Role.INSTRUCTOR,
      avatarUrl: null,
      isActive: true,
    },
  });

  const instructor2 = await prisma.user.upsert({
    where: { email: "sabahsamed@gmail.com" },
    update: {},
    create: {
      fullName: "Sabah Samad",
      email: "sabahsamed@gmail.com",
      hashedPassword: passwordHash,
      role: Role.INSTRUCTOR,
      avatarUrl: null,
      isActive: true,
    },
  });

  const instructors = [instructor1.id, instructor2.id];

  const courses = [
    {
      title: "Modern JavaScript Fundamentals",
      slug: "modern-javascript-fundamentals",
      description:
        "Comprehensive introduction to modern JavaScript, covering ES6+, async programming, and browser APIs.",
      instructorId: instructors[1],
      price: 4999,
      lessons: [
        "JS Runtime",
        "Variables & Types",
        "Functions",
        "Objects & Arrays",
        "ES6+",
        "Async JS",
        "DOM",
        "Modules",
        "Error Handling",
        "Mini Project",
      ],
      quizzes: [
        {
          question: "Which is not a JS type?",
          options: ["String", "Boolean", "Integer", "Symbol"],
          answer: "Integer",
        },
      ],
    },

    {
      title: "Backend Development with Node.js & Express",
      slug: "backend-nodejs-express",
      description: "Build scalable backend APIs with Node.js.",
      instructorId: instructors[1],
      price: 6999,
      lessons: [
        "Node Basics",
        "Express Setup",
        "Routing",
        "Middleware",
        "Auth",
        "DB Integration",
        "Error Handling",
        "Security",
        "Docs",
        "Project",
      ],
      quizzes: [
        {
          question: "Node.js is used for?",
          options: ["Frontend", "Backend", "Mobile", "DB"],
          answer: "Backend",
        },
      ],
    },

    {
      title: "Database Design with PostgreSQL",
      slug: "database-design-postgresql",
      description: "Master relational databases and SQL.",
      instructorId: instructors[0],
      price: 5499,
      lessons: [
        "SQL Basics",
        "Schema Design",
        "Indexes",
        "Joins",
        "Transactions",
        "Optimization",
        "Stored Procedures",
        "Scaling",
        "Backups",
        "Project",
      ],
      quizzes: [
        {
          question: "SQL stands for?",
          options: [
            "Structured Query Language",
            "Simple Query",
            "Standard Query",
            "System Query",
          ],
          answer: "Structured Query Language",
        },
      ],
    },

    {
      title: "Data Structures and Algorithms",
      slug: "data-structures-algorithms",
      description: "Core DSA for interviews and problem solving.",
      instructorId: instructors[0],
      price: 6999,
      lessons: [
        "Big-O",
        "Arrays",
        "Linked List",
        "Stack/Queue",
        "Trees",
        "Graphs",
        "Sorting",
        "DP",
        "Greedy",
        "Practice",
      ],
      quizzes: [
        {
          question: "Stack follows?",
          options: ["FIFO", "LIFO", "Random", "None"],
          answer: "LIFO",
        },
      ],
    },
    {
      title: "Frontend Development with React & Next.js",
      slug: "frontend-react-nextjs",
      description: "Build modern UI apps with React and Next.js.",
      instructorId: instructors[1],
      price: 6499,
      lessons: [
        "React Basics",
        "Components",
        "Hooks",
        "State Management",
        "Routing",
        "Next.js App Router",
        "SSR & SSG",
        "API Routes",
        "Styling",
        "Project",
      ],
      quizzes: [
        {
          question: "React uses?",
          options: ["DOM", "Virtual DOM", "Shadow DOM", "None"],
          answer: "Virtual DOM",
        },
      ],
    },

    {
      title: "Fullstack TypeScript Engineering",
      slug: "fullstack-typescript",
      description: "End-to-end apps using TS, Next.js, NestJS.",
      instructorId: instructors[0],
      price: 7999,
      lessons: [
        "TS Basics",
        "Advanced Types",
        "Backend (NestJS)",
        "Frontend (Next.js)",
        "Auth",
        "API Design",
        "DB (Postgres)",
        "Deployment",
        "Scaling",
        "Capstone",
      ],
      quizzes: [
        {
          question: "TypeScript is?",
          options: ["Superset of JS", "Framework", "DB", "Library"],
          answer: "Superset of JS",
        },
      ],
    },

    {
      title: "DevOps & CI/CD Fundamentals",
      slug: "devops-cicd",
      description: "Learn deployment pipelines and cloud basics.",
      instructorId: instructors[0],
      price: 5999,
      lessons: [
        "Linux Basics",
        "Docker",
        "CI/CD",
        "GitHub Actions",
        "Cloud Intro",
        "AWS Basics",
        "Monitoring",
        "Scaling",
        "Security",
        "Project",
      ],
      quizzes: [
        {
          question: "Docker is?",
          options: ["VM", "Container", "OS", "Server"],
          answer: "Container",
        },
      ],
    },

    {
      title: "System Design for Engineers",
      slug: "system-design",
      description: "Design scalable systems like real-world apps.",
      instructorId: instructors[1],
      price: 8999,
      lessons: [
        "Scalability",
        "Load Balancing",
        "Caching",
        "Databases",
        "Microservices",
        "Queues",
        "CAP Theorem",
        "Design Patterns",
        "Case Studies",
        "Interview Prep",
      ],
      quizzes: [
        {
          question: "CAP stands for?",
          options: [
            "Consistency Availability Partition",
            "Cache API Process",
            "Compute Access Protocol",
            "None",
          ],
          answer: "Consistency Availability Partition",
        },
      ],
    },

    {
      title: "Authentication & Security in Web Apps",
      slug: "auth-security",
      description: "Deep dive into auth systems and web security.",
      instructorId: instructors[1],
      price: 5799,
      lessons: [
        "Auth Basics",
        "JWT",
        "OAuth",
        "Sessions",
        "RBAC",
        "Security Threats",
        "XSS/CSRF",
        "Encryption",
        "Best Practices",
        "Project",
      ],
      quizzes: [
        {
          question: "JWT stands for?",
          options: ["JSON Web Token", "Java Web Token", "JS Web Token", "None"],
          answer: "JSON Web Token",
        },
      ],
    },
  ];

  for (const course of courses) {
    const createdCourse = await prisma.course.upsert({
      where: { slug: course.slug },
      update: {},
      create: {
        title: course.title,
        slug: course.slug,
        description: course.description,
        instructorId: course.instructorId,
        price: course.price,
        isPublished: true,
      },
    });

    // Create lessons
    const lessonCount = await prisma.lesson.count({
      where: { courseId: createdCourse.id },
    });

    if (lessonCount === 0) {
      await prisma.lesson.createMany({
        data: course.lessons.map((title, index) => ({
          title,
          order: index + 1,
          courseId: createdCourse.id,
        })),
      });
    }

    // Create quizzes
    const quizCount = await prisma.quiz.count({
      where: { courseId: createdCourse.id },
    });

    if (quizCount === 0 && course.quizzes) {
      await prisma.quiz.createMany({
        data: course.quizzes.map((quiz) => ({
          question: quiz.question,
          options: quiz.options,
          answer: quiz.answer,
          courseId: createdCourse.id,
        })),
      });
      console.log(`Added ${course.quizzes.length} quizzes for ${course.title}`);
    }
  }
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
