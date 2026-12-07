import bcrypt from "bcryptjs";
import { PrismaClient } from "./generated/client";
import {
  EnrollmentStatus,
  LessonType,
  LiveSessionPlatform,
  PaymentStatus,
  Role,
} from "./generated/enums";

const prisma = new PrismaClient();

// Shared demo password for every seeded account.
const seedPassword = "bl9saW1pdD0xJmNvbm5lY3Rfd";
const passwordHash = await bcrypt.hash(seedPassword, 10);

// Demo media uses public URLs; the seed does not upload files.
const SAMPLE_ARTICLE =
  "https://developer.mozilla.org/en-US/docs/Web/JavaScript";
const SAMPLE_VIDEO =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";
const SAMPLE_STREAM = "https://www.youtube.com/watch?v=W6NZfCO5SIk";
const SAMPLE_TWITCH = "https://www.twitch.tv/videos/1234567890";

const addDays = (days: number, hour = 18) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
};

interface SeedQuiz {
  moduleOrder?: number;
  question: string;
  options: string[];
  answer: string;
}

interface SeedCourse {
  title: string;
  slug: string;
  description: string;
  instructorEmail: string;
  price: number;
  featured?: boolean;
  lessons: string[];
  quizzes: SeedQuiz[];
}

interface SeedStudent {
  fullName: string;
  email: string;
  bio: string;
  courseSlugs: string[];
  completedLessons: number;
}

interface SeedCohort {
  courseSlug: string;
  name: string;
  description: string;
  imageUrl: string;
  startInDays: number;
  endInDays: number;
  memberEmails: string[];
}

interface SeedLiveSession {
  title: string;
  description: string;
  platform: LiveSessionPlatform;
  courseSlug?: string;
  cohortName?: string;
  daysFromNow: number;
  durationMinutes: number;
}

interface SeedPost {
  courseSlug: string;
  authorEmail: string;
  content: string;
  comments: Array<{ authorEmail: string; content: string }>;
  likedBy: string[];
}

interface SeededCourse {
  id: string;
  instructorId: string;
  slug: string;
  price: number;
}
const instructors = [
  {
    fullName: "John Doe",
    email: "john@academy.dev",
    bio: "Staff engineer and educator. I teach databases, systems, and the parts of engineering that survive beyond the framework of the month.",
    websiteUrl: "https://johndoe.dev",
    twitterUrl: "https://twitter.com/johndoe",
    linkedinUrl: "https://linkedin.com/in/johndoe",
    githubUrl: "https://github.com/johndoe",
    youtubeUrl: "https://youtube.com/@johndoe",
  },
  {
    fullName: "Alice Academy",
    email: "alice@academy.dev",
    bio: "Full-stack developer turned instructor. I love making JavaScript, React, and backend architecture click for beginners.",
    websiteUrl: "https://aliceacademy.dev",
    twitterUrl: "https://twitter.com/aliceacademy",
    linkedinUrl: "https://linkedin.com/in/aliceacademy",
    githubUrl: "https://github.com/aliceacademy",
    youtubeUrl: "https://youtube.com/@aliceacademy",
  },
];

const adminUser = {
  fullName: "Platform Admin",
  email: "admin@academy.dev",
};

const students: SeedStudent[] = [
  {
    fullName: "Maya Patel",
    email: "maya@student.dev",
    bio: "Frontend developer learning full-stack. Currently obsessed with TypeScript.",
    courseSlugs: [
      "modern-javascript-fundamentals",
      "frontend-react-nextjs",
      "fullstack-typescript",
    ],
    completedLessons: 6,
  },
  {
    fullName: "Liam Chen",
    email: "liam@student.dev",
    bio: "Backend engineer who wants to design systems that do not fall over.",
    courseSlugs: [
      "backend-nodejs-express",
      "database-design-postgresql",
      "system-design",
    ],
    completedLessons: 4,
  },
  {
    fullName: "Sofia Rossi",
    email: "sofia@student.dev",
    bio: "CS student preparing for interviews and building side projects.",
    courseSlugs: [
      "data-structures-algorithms",
      "modern-javascript-fundamentals",
    ],
    completedLessons: 10,
  },
  {
    fullName: "Noah Williams",
    email: "noah@student.dev",
    bio: "DevOps learner automating everything that can be automated.",
    courseSlugs: ["devops-cicd", "backend-nodejs-express"],
    completedLessons: 3,
  },
  {
    fullName: "Aisha Khan",
    email: "aisha@student.dev",
    bio: "Security-minded full-stack developer. I break apps before users do.",
    courseSlugs: ["auth-security", "fullstack-typescript"],
    completedLessons: 5,
  },
  {
    fullName: "Diego Alvarez",
    email: "diego@student.dev",
    bio: "Product-minded engineer exploring frontend architecture.",
    courseSlugs: [
      "frontend-react-nextjs",
      "system-design",
      "modern-javascript-fundamentals",
    ],
    completedLessons: 2,
  },
];

const courses: SeedCourse[] = [
  {
    title: "Modern JavaScript Fundamentals",
    slug: "modern-javascript-fundamentals",
    description:
      "Comprehensive introduction to modern JavaScript, covering ES6+, async programming, and browser APIs.",
    instructorEmail: "alice@academy.dev",
    price: 4999,
    featured: true,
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
    instructorEmail: "alice@academy.dev",
    price: 6999,
    featured: true,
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
    instructorEmail: "john@academy.dev",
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
    instructorEmail: "john@academy.dev",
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
    instructorEmail: "alice@academy.dev",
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
    instructorEmail: "john@academy.dev",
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
    instructorEmail: "john@academy.dev",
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
    instructorEmail: "alice@academy.dev",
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
    instructorEmail: "alice@academy.dev",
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

const moduleBlueprints = [
  {
    title: "Getting started",
    description: "Environment setup, core vocabulary, and the mental model.",
    lessonRange: [1, 4] as const,
  },
  {
    title: "Core concepts",
    description: "The ideas you will reach for in every project.",
    lessonRange: [5, 7] as const,
  },
  {
    title: "Hands-on project",
    description: "Apply everything in a guided, portfolio-ready build.",
    lessonRange: [8, 10] as const,
  },
];

const lessonDurations = ["8 min", "12 min", "15 min", "18 min", "22 min"];

const cohorts: SeedCohort[] = [
  {
    courseSlug: "modern-javascript-fundamentals",
    name: "JS Launchpad — January 2027",
    description:
      "A beginner-friendly cohort that meets twice a week. We build a small app together and review each other's code.",
    imageUrl:
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
    startInDays: 14,
    endInDays: 74,
    memberEmails: [
      "maya@student.dev",
      "sofia@student.dev",
      "diego@student.dev",
    ],
  },
  {
    courseSlug: "modern-javascript-fundamentals",
    name: "JS Launchpad — March 2027",
    description:
      "Weekend cohort for people switching careers. Focus on fundamentals and interview-style exercises.",
    imageUrl:
      "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=1200&q=80",
    startInDays: 60,
    endInDays: 120,
    memberEmails: ["diego@student.dev"],
  },
  {
    courseSlug: "backend-nodejs-express",
    name: "API Builders — February 2027",
    description:
      "Build and deploy a production-shaped REST API with authentication and tests.",
    imageUrl:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
    startInDays: 21,
    endInDays: 81,
    memberEmails: ["liam@student.dev", "noah@student.dev"],
  },
  {
    courseSlug: "frontend-react-nextjs",
    name: "React Studio — January 2027",
    description:
      "Design systems, accessibility, and performance. Bring a product idea and ship it.",
    imageUrl:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=80",
    startInDays: 10,
    endInDays: 70,
    memberEmails: ["maya@student.dev", "diego@student.dev"],
  },
];

const liveSessions: SeedLiveSession[] = [
  {
    title: "JavaScript Q&A: async patterns",
    description:
      "Bring your async/await questions. We will debug real snippets together.",
    platform: LiveSessionPlatform.GOOGLE_MEET,
    courseSlug: "modern-javascript-fundamentals",
    daysFromNow: 3,
    durationMinutes: 60,
  },
  {
    title: "JS Launchpad kickoff",
    description:
      "Meet your cohort, walk through the syllabus, and set your learning goals.",
    platform: LiveSessionPlatform.YOUTUBE_LIVE,
    cohortName: "JS Launchpad — January 2027",
    daysFromNow: 14,
    durationMinutes: 90,
  },
  {
    title: "Building an Express API live",
    description:
      "We scaffold an API, add validation, and wire up PostgreSQL in one session.",
    platform: LiveSessionPlatform.TWITCH,
    courseSlug: "backend-nodejs-express",
    daysFromNow: 5,
    durationMinutes: 75,
  },
  {
    title: "API Builders office hours",
    description: "Open office hours for the February cohort. Bring blockers.",
    platform: LiveSessionPlatform.GOOGLE_MEET,
    cohortName: "API Builders — February 2027",
    daysFromNow: 21,
    durationMinutes: 45,
  },
  {
    title: "React Studio design review",
    description:
      "Show your in-progress UI and get feedback on layout and accessibility.",
    platform: LiveSessionPlatform.GOOGLE_MEET,
    cohortName: "React Studio — January 2027",
    daysFromNow: 10,
    durationMinutes: 60,
  },
  {
    title: "System design deep dive: caching",
    description:
      "Cache layers, invalidation strategies, and the tradeoffs that actually matter.",
    platform: LiveSessionPlatform.YOUTUBE_LIVE,
    courseSlug: "system-design",
    daysFromNow: 8,
    durationMinutes: 90,
  },
];

const communityPosts: SeedPost[] = [
  {
    courseSlug: "modern-javascript-fundamentals",
    authorEmail: "alice@academy.dev",
    content:
      "Welcome to the JavaScript course community! Introduce yourself: what are you building and what is one thing you want to get better at?",
    comments: [
      {
        authorEmail: "maya@student.dev",
        content:
          "I'm Maya. I want to stop reaching for libraries before understanding the fundamentals. Currently on the async module.",
      },
      {
        authorEmail: "sofia@student.dev",
        content:
          "Sofia here. Building a budgeting app while studying for interviews. The closures lesson finally clicked for me.",
      },
    ],
    likedBy: ["maya@student.dev", "sofia@student.dev", "diego@student.dev"],
  },
  {
    courseSlug: "modern-javascript-fundamentals",
    authorEmail: "maya@student.dev",
    content:
      "Sharing a small gotcha: `Array.prototype.sort` mutates the original array. I spent an hour debugging why my lesson list kept reversing. Spread first!",
    comments: [
      {
        authorEmail: "alice@academy.dev",
        content:
          "Great catch. A quick rule: if the method can change the array, copy it first unless you explicitly want mutation.",
      },
      {
        authorEmail: "diego@student.dev",
        content: "This explains so much about a bug I had last week.",
      },
    ],
    likedBy: ["alice@academy.dev", "diego@student.dev"],
  },
  {
    courseSlug: "backend-nodejs-express",
    authorEmail: "liam@student.dev",
    content:
      "How are you structuring validation in Express? I keep repeating the same checks in controllers. Thinking about a small helper.",
    comments: [
      {
        authorEmail: "alice@academy.dev",
        content:
          "A shared validation helper is a good instinct. Keep it schema-driven so the route and the service agree on the contract.",
      },
    ],
    likedBy: ["noah@student.dev", "alice@academy.dev"],
  },
  {
    courseSlug: "frontend-react-nextjs",
    authorEmail: "diego@student.dev",
    content:
      "Question about App Router: when should a component be a server component versus a client component? I keep adding `use client` everywhere.",
    comments: [
      {
        authorEmail: "alice@academy.dev",
        content:
          "Start on the server. Add `use client` only when you need state, effects, or browser APIs. Push it down to the smallest leaf component.",
      },
      {
        authorEmail: "maya@student.dev",
        content:
          "The data-fetching lesson helped me here. Moving the fetch up and the interactive bits down reduced my bundle a lot.",
      },
    ],
    likedBy: ["maya@student.dev", "alice@academy.dev"],
  },
  {
    courseSlug: "system-design",
    authorEmail: "liam@student.dev",
    content:
      "Trying to wrap my head around cache invalidation. Is TTL usually enough for a first version, or do you reach for event-driven invalidation immediately?",
    comments: [
      {
        authorEmail: "john@academy.dev",
        content:
          "Start with TTL and a clear cache key. Add event-driven invalidation when stale reads actually hurt users or money. Measure first.",
      },
    ],
    likedBy: ["diego@student.dev"],
  },
];

/**
 * Users
 */
async function seedUsers() {
  const admin = await prisma.user.upsert({
    where: { email: adminUser.email },
    update: {
      fullName: adminUser.fullName,
      role: Role.ADMIN,
      isActive: true,
      emailVerified: true,
    },
    create: {
      fullName: adminUser.fullName,
      email: adminUser.email,
      hashedPassword: passwordHash,
      role: Role.ADMIN,
      isActive: true,
      emailVerified: true,
    },
  });

  const instructorRecords = await Promise.all(
    instructors.map((instructor) =>
      prisma.user.upsert({
        where: { email: instructor.email },
        update: {
          fullName: instructor.fullName,
          bio: instructor.bio,
          websiteUrl: instructor.websiteUrl,
          twitterUrl: instructor.twitterUrl,
          linkedinUrl: instructor.linkedinUrl,
          githubUrl: instructor.githubUrl,
          youtubeUrl: instructor.youtubeUrl,
          role: Role.INSTRUCTOR,
          isActive: true,
          emailVerified: true,
        },
        create: {
          fullName: instructor.fullName,
          email: instructor.email,
          hashedPassword: passwordHash,
          bio: instructor.bio,
          websiteUrl: instructor.websiteUrl,
          twitterUrl: instructor.twitterUrl,
          linkedinUrl: instructor.linkedinUrl,
          githubUrl: instructor.githubUrl,
          youtubeUrl: instructor.youtubeUrl,
          role: Role.INSTRUCTOR,
          isActive: true,
          emailVerified: true,
        },
      }),
    ),
  );

  const studentRecords = await Promise.all(
    students.map((student) =>
      prisma.user.upsert({
        where: { email: student.email },
        update: {
          fullName: student.fullName,
          bio: student.bio,
          role: Role.STUDENT,
          isActive: true,
          emailVerified: true,
        },
        create: {
          fullName: student.fullName,
          email: student.email,
          hashedPassword: passwordHash,
          bio: student.bio,
          role: Role.STUDENT,
          isActive: true,
          emailVerified: true,
        },
      }),
    ),
  );

  return {
    admin,
    instructors: instructorRecords,
    students: studentRecords,
  };
}

/**
 * Course curriculum: courses, modules, lessons, quizzes.
 */
async function seedCourses() {
  const instructorByEmail = new Map(
    (await prisma.user.findMany({ where: { role: Role.INSTRUCTOR } })).map(
      (instructor) => [instructor.email, instructor],
    ),
  );

  const coursesBySlug = new Map<string, SeededCourse>();

  for (const course of courses) {
    const instructor = instructorByEmail.get(course.instructorEmail);
    if (!instructor) {
      throw new Error(
        `Instructor ${course.instructorEmail} is missing for ${course.slug}`,
      );
    }

    const createdCourse = await prisma.course.upsert({
      where: { slug: course.slug },
      update: {
        title: course.title,
        description: course.description,
        price: course.price,
        instructorId: instructor.id,
        isPublished: true,
        featured: course.featured ?? false,
      },
      create: {
        title: course.title,
        slug: course.slug,
        description: course.description,
        instructorId: instructor.id,
        price: course.price,
        isPublished: true,
        featured: course.featured ?? false,
      },
    });

    coursesBySlug.set(course.slug, createdCourse);

    const modules: Array<{ id: string; order: number }> = [];

    for (const [index, module] of moduleBlueprints.entries()) {
      const createdModule = await prisma.module.upsert({
        where: {
          courseId_order: { courseId: createdCourse.id, order: index + 1 },
        },
        update: {
          title: module.title,
          description: module.description,
        },
        create: {
          courseId: createdCourse.id,
          title: module.title,
          description: module.description,
          order: index + 1,
        },
      });

      modules.push({ id: createdModule.id, order: createdModule.order });
    }

    for (const [index, title] of course.lessons.entries()) {
      const order = index + 1;
      const module = moduleBlueprints.findIndex(
        (blueprint) =>
          order >= blueprint.lessonRange[0] &&
          order <= blueprint.lessonRange[1],
      );
      const moduleId = modules[module]?.id;
      const duration = lessonDurations[index % lessonDurations.length];
      const lesson = buildLessonBlueprint(title);

      await prisma.lesson.upsert({
        where: { courseId_order: { courseId: createdCourse.id, order } },
        update: {
          title,
          description: lesson.description,
          type: lesson.type,
          content: lesson.content,
          videoUrl: lesson.videoUrl,
          resourceUrl: lesson.resourceUrl,
          resourceName: lesson.resourceName,
          duration,
          moduleId,
        },
        create: {
          courseId: createdCourse.id,
          title,
          description: lesson.description,
          type: lesson.type,
          content: lesson.content,
          videoUrl: lesson.videoUrl,
          resourceUrl: lesson.resourceUrl,
          resourceName: lesson.resourceName,
          duration,
          order,
          moduleId,
        },
      });
    }

    for (const quiz of course.quizzes) {
      const module = modules.find(
        (item) => item.order === (quiz.moduleOrder ?? 2),
      );
      if (!module) {
        throw new Error(
          `Module ${quiz.moduleOrder ?? 2} is missing for ${course.slug}`,
        );
      }

      const existingQuiz = await prisma.quiz.findFirst({
        where: { courseId: createdCourse.id, question: quiz.question },
        select: { id: true },
      });
      const data = {
        question: quiz.question,
        options: quiz.options,
        answer: quiz.answer,
        courseId: createdCourse.id,
        moduleId: module.id,
      };

      if (existingQuiz) {
        await prisma.quiz.update({
          where: { id: existingQuiz.id },
          data,
        });
      } else {
        await prisma.quiz.create({ data });
      }
    }
  }

  return coursesBySlug;
}

function buildLessonBlueprint(title: string) {
  const description = `${title}: key ideas, worked examples, and a short practice task.`;
  const content = `This lesson covers ${title.toLowerCase()} in depth.

You will see a short explanation, two worked examples, and a practice task you can complete in about ten minutes.

Key takeaways:
- Understand the vocabulary used in later lessons.
- Recognise the common mistakes and how to avoid them.
- Apply the idea in a small exercise before moving on.`;

  const formats = [
    "TEXT",
    "ARTICLE",
    "VIDEO",
    "YOUTUBE",
    "TWITCH",
    "RESOURCE",
  ] as const;

  const format = formats[title.length % formats.length];

  switch (format) {
    case "YOUTUBE":
      return {
        type: LessonType.YOUTUBE,
        description,
        content:
          "Watch the walkthrough, then recreate the example in your own editor.",
        videoUrl: SAMPLE_STREAM,
        resourceUrl: null,
        resourceName: null,
      };
    case "VIDEO":
      return {
        type: LessonType.VIDEO,
        description,
        content:
          "Watch the short video, then recreate the example in your own editor.",
        videoUrl: SAMPLE_VIDEO,
        resourceUrl: null,
        resourceName: null,
      };
    case "TWITCH":
      return {
        type: LessonType.TWITCH,
        description,
        content:
          "A recorded live-coding session. Pause at each checkpoint and try it yourself.",
        videoUrl: SAMPLE_TWITCH,
        resourceUrl: null,
        resourceName: null,
      };
    case "ARTICLE":
      return {
        type: LessonType.ARTICLE,
        description,
        content,
        videoUrl: null,
        resourceUrl: SAMPLE_ARTICLE,
        resourceName: "Further reading (MDN)",
      };
    case "RESOURCE":
      return {
        type: LessonType.RESOURCE,
        description,
        content:
          "Use the linked reference while you work through the practice task.",
        videoUrl: null,
        resourceUrl: SAMPLE_ARTICLE,
        resourceName: `${title} reference notes`,
      };
    case "TEXT":
    default:
      return {
        type: LessonType.TEXT,
        description,
        content,
        videoUrl: null,
        resourceUrl: null,
        resourceName: null,
      };
  }
}

/**
 * Enrollments, paid orders, progress, reviews, cart, wishlist, billing.
 */
async function seedStudentActivity(coursesBySlug: Map<string, SeededCourse>) {
  const studentByEmail = new Map(
    (await prisma.user.findMany({ where: { role: Role.STUDENT } })).map(
      (student) => [student.email, student],
    ),
  );

  let orderCounter = 0;

  for (const student of students) {
    const record = studentByEmail.get(student.email);
    if (!record) continue;

    const enrolledCourses = student.courseSlugs
      .map((slug) => coursesBySlug.get(slug))
      .filter(
        (
          course,
        ): course is SeededCourse => Boolean(course),
      );

    for (const [index, course] of enrolledCourses.entries()) {
      orderCounter += 1;
      const razorpayOrderId = `seed_order_${orderCounter}`;
      const paidAt = addDays(-(7 * (index + 1)));

      const existingOrder = await prisma.order.findFirst({
        where: { razorpayOrderId },
      });

      const order =
        existingOrder ??
        (await prisma.order.create({
          data: {
            userId: record.id,
            courseId: course.id,
            price: course.price,
            currency: "INR",
            status: PaymentStatus.PAID,
            razorpayOrderId,
            razorpayPaymentId: `seed_payment_${orderCounter}`,
            razorpaySignature: "seed_signature",
            paidAt,
            billingName: student.fullName,
            billingEmail: student.email,
            billingCountry: "India",
          },
        }));

      const lessons = await prisma.lesson.findMany({
        where: { courseId: course.id },
        orderBy: { order: "asc" },
      });

      const completedCount = Math.min(student.completedLessons, lessons.length);
      for (const lesson of lessons.slice(0, completedCount)) {
        await prisma.userProgress.upsert({
          where: {
            userId_lessonId: { userId: record.id, lessonId: lesson.id },
          },
          update: { completed: true, completedAt: addDays(-2) },
          create: {
            userId: record.id,
            lessonId: lesson.id,
            completed: true,
            completedAt: addDays(-2),
          },
        });
      }

      const quizModules = await prisma.module.findMany({
        where: { courseId: course.id, quizzes: { some: {} } },
        select: {
          id: true,
          lessons: { select: { order: true } },
        },
      });

      for (const module of quizModules) {
        const moduleLessonsCompleted =
          module.lessons.length > 0 &&
          module.lessons.every((lesson) => lesson.order <= completedCount);
        if (!moduleLessonsCompleted) continue;

        await prisma.quizAttempt.upsert({
          where: {
            userId_moduleId: { userId: record.id, moduleId: module.id },
          },
          update: { score: 80, passed: true },
          create: {
            userId: record.id,
            courseId: course.id,
            moduleId: module.id,
            score: 80,
            passed: true,
          },
        });
      }

      const allModuleQuizzesPassed = quizModules.every(
        (module) =>
          module.lessons.length > 0 &&
          module.lessons.every((lesson) => lesson.order <= completedCount),
      );
      const isCompleted =
        completedCount >= lessons.length && allModuleQuizzesPassed;

      await prisma.enrollment.upsert({
        where: {
          userId_courseId: { userId: record.id, courseId: course.id },
        },
        update: {
          status: isCompleted
            ? EnrollmentStatus.COMPLETED
            : EnrollmentStatus.ACTIVE,
          completedAt: isCompleted ? addDays(-1) : null,
        },
        create: {
          userId: record.id,
          courseId: course.id,
          orderId: order.id,
          status: isCompleted
            ? EnrollmentStatus.COMPLETED
            : EnrollmentStatus.ACTIVE,
          enrolledAt: paidAt,
          completedAt: isCompleted ? addDays(-1) : null,
        },
      });
    }

    // Reviews for the first two enrolled courses.
    for (const [index, course] of enrolledCourses.slice(0, 2).entries()) {
      await prisma.review.upsert({
        where: {
          userId_courseId: { userId: record.id, courseId: course.id },
        },
        update: {},
        create: {
          userId: record.id,
          courseId: course.id,
          rating: index % 2 === 0 ? 5 : 4,
          comment:
            index % 2 === 0
              ? "Clear explanations and useful exercises. The module structure makes it easy to pick up where I left off."
              : "Solid course. I would have liked one more project at the end, but the lessons are excellent.",
        },
      });
    }

    await prisma.billingAddress.upsert({
      where: { userId: record.id },
      update: {},
      create: {
        userId: record.id,
        name: student.fullName,
        email: student.email,
        phone: "9876543210",
        address: "12 Learning Lane",
        city: "Bengaluru",
        state: "Karnataka",
        country: "India",
        zip: "560001",
      },
    });
  }

  // Cart and wishlist examples for Maya.
  const maya = studentByEmail.get("maya@student.dev");
  const cartCourse = coursesBySlug.get("system-design");
  const wishlistCourse = coursesBySlug.get("auth-security");

  if (maya && cartCourse) {
    await prisma.cartItem.upsert({
      where: {
        userId_courseId: { userId: maya.id, courseId: cartCourse.id },
      },
      update: {},
      create: { userId: maya.id, courseId: cartCourse.id },
    });
  }

  if (maya && wishlistCourse) {
    await prisma.wishlistItem.upsert({
      where: {
        userId_courseId: { userId: maya.id, courseId: wishlistCourse.id },
      },
      update: {},
      create: { userId: maya.id, courseId: wishlistCourse.id },
    });
  }
}

/**
 * Cohorts and their members.
 */
async function seedCohorts(coursesBySlug: Map<string, SeededCourse>) {
  const userByEmail = new Map(
    (await prisma.user.findMany()).map((user) => [user.email, user]),
  );

  const cohortsByName = new Map<string, { id: string }>();

  for (const cohort of cohorts) {
    const course = coursesBySlug.get(cohort.courseSlug);
    if (!course) continue;

    const existing = await prisma.cohort.findFirst({
      where: { name: cohort.name, courseId: course.id },
    });

    const data = {
      name: cohort.name,
      description: cohort.description,
      imageUrl: cohort.imageUrl,
      courseId: course.id,
      instructorId: course.instructorId,
      startDate: addDays(cohort.startInDays, 9),
      endDate: addDays(cohort.endInDays, 9),
    };
    const record = existing
      ? await prisma.cohort.update({
          where: { id: existing.id },
          data,
        })
      : await prisma.cohort.create({ data });

    cohortsByName.set(cohort.name, record);

    for (const email of cohort.memberEmails) {
      const member = userByEmail.get(email);
      if (!member) continue;

      await prisma.cohortMember.upsert({
        where: {
          cohortId_userId: { cohortId: record.id, userId: member.id },
        },
        update: {},
        create: { cohortId: record.id, userId: member.id },
      });
    }
  }

  return cohortsByName;
}

/**
 * Live sessions attached to courses or cohorts.
 */
async function seedLiveSessions(
  coursesBySlug: Map<string, SeededCourse>,
  cohortsByName: Map<string, { id: string }>,
) {
  for (const session of liveSessions) {
    const course = session.courseSlug
      ? coursesBySlug.get(session.courseSlug)
      : undefined;
    const cohort = session.cohortName
      ? cohortsByName.get(session.cohortName)
      : undefined;

    if (!course && !cohort) continue;

    const cohortRecord = cohort
      ? await prisma.cohort.findUnique({
          where: { id: cohort.id },
          select: { id: true, instructorId: true, courseId: true },
        })
      : null;

    const instructorId = course?.instructorId ?? cohortRecord?.instructorId;
    if (!instructorId) continue;

    const existing = await prisma.liveSession.findFirst({
      where: { title: session.title, instructorId },
    });

    if (existing) continue;

    const startsAt = addDays(session.daysFromNow);
    const endsAt = new Date(startsAt);
    endsAt.setMinutes(endsAt.getMinutes() + session.durationMinutes);

    await prisma.liveSession.create({
      data: {
        title: session.title,
        description: session.description,
        platform: session.platform,
        joinUrl:
          session.platform === LiveSessionPlatform.GOOGLE_MEET
            ? "https://meet.google.com/abc-defg-hij"
            : session.platform === LiveSessionPlatform.YOUTUBE_LIVE
              ? "https://www.youtube.com/watch?v=W6NZfCO5SIk"
              : "https://www.twitch.tv/aliceacademy",
        startsAt,
        endsAt,
        courseId: course?.id ?? cohortRecord?.courseId ?? null,
        cohortId: cohort?.id ?? null,
        instructorId,
      },
    });
  }
}

/**
 * Community posts, comments, and likes.
 */
async function seedCommunity(coursesBySlug: Map<string, SeededCourse>) {
  const userByEmail = new Map(
    (await prisma.user.findMany()).map((user) => [user.email, user]),
  );

  for (const post of communityPosts) {
    const course = coursesBySlug.get(post.courseSlug);
    const author = userByEmail.get(post.authorEmail);
    if (!course || !author) continue;

    const existing = await prisma.post.findFirst({
      where: {
        courseId: course.id,
        authorId: author.id,
        content: post.content,
      },
    });

    const record =
      existing ??
      (await prisma.post.create({
        data: {
          courseId: course.id,
          authorId: author.id,
          content: post.content,
        },
      }));

    for (const comment of post.comments) {
      const commentAuthor = userByEmail.get(comment.authorEmail);
      if (!commentAuthor) continue;

      const existingComment = await prisma.comment.findFirst({
        where: {
          postId: record.id,
          authorId: commentAuthor.id,
          content: comment.content,
        },
      });

      if (!existingComment) {
        await prisma.comment.create({
          data: {
            postId: record.id,
            authorId: commentAuthor.id,
            content: comment.content,
          },
        });
      }
    }

    for (const email of post.likedBy) {
      const liker = userByEmail.get(email);
      if (!liker) continue;

      await prisma.postLike.upsert({
        where: {
          postId_userId: { postId: record.id, userId: liker.id },
        },
        update: {},
        create: { postId: record.id, userId: liker.id },
      });
    }
  }
}

async function main() {
  console.log("Seeding users...");
  const { admin } = await seedUsers();

  console.log("Seeding courses, modules, lessons, and quizzes...");
  const coursesBySlug = await seedCourses();

  console.log("Seeding enrollments, orders, progress, and reviews...");
  await seedStudentActivity(coursesBySlug);

  console.log("Seeding cohorts...");
  const cohortsByName = await seedCohorts(coursesBySlug);

  console.log("Seeding live sessions...");
  await seedLiveSessions(coursesBySlug, cohortsByName);

  console.log("Seeding community posts, comments, and likes...");
  await seedCommunity(coursesBySlug);

  console.log("");
  console.log("Seed complete.");
  console.log(`Admin: ${admin.email}`);
  console.log(
    `Instructors: ${instructors.map((item) => item.email).join(", ")}`,
  );
  console.log(`Students: ${students.map((item) => item.email).join(", ")}`);
  console.log(`Demo password for every seeded account: ${seedPassword}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
