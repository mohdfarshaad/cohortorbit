import bcrypt from "bcryptjs";
import { PrismaClient } from "./generated/client";
import { Role } from "./generated/enums";

const prisma = new PrismaClient();

const passwordHash = await bcrypt.hash("password123", 10);

async function main() {
  const instructor1 = await prisma.user.upsert({
    where: { email: "john@academy.dev" },
    update: {},
    create: {
      fullName: "John Carter",
      email: "john@academy.dev",
      hashedPassword: passwordHash,
      role: Role.INSTRUCTOR,
      avatarUrl: null,
      isActive: true,
    },
  });

  const instructor2 = await prisma.user.upsert({
    where: { email: "sarah@academy.dev" },
    update: {},
    create: {
      fullName: "Sarah Mitchell",
      email: "sarah@academy.dev",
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
        "Introduction to JavaScript & Runtime Environments",
        "Variables, Data Types, and Operators",
        "Functions and Scope",
        "Arrays and Objects",
        "ES6+ Features",
        "Asynchronous JavaScript (Promises & Async/Await)",
        "DOM Manipulation",
        "Modules and Tooling",
        "Error Handling",
        "Mini Project: Interactive Web App",
      ],
      quizzes: [
        {
          question: "Which of the following is NOT a JavaScript data type?",
          options: ["String", "Boolean", "Integer", "Symbol"],
          answer: "Integer",
        },
        {
          question: "What will 'console.log(typeof [])' output?",
          options: ["array", "object", "undefined", "null"],
          answer: "object",
        },
        {
          question:
            "Which method is used to add elements to the end of an array?",
          options: ["push()", "pop()", "shift()", "unshift()"],
          answer: "push()",
        },
        {
          question: "What does the '=== operator' check?",
          options: [
            "Value only",
            "Type only",
            "Value and type",
            "Reference only",
          ],
          answer: "Value and type",
        },
        {
          question:
            "Which of the following is used to declare a constant in JavaScript?",
          options: ["let", "var", "const", "constant"],
          answer: "const",
        },
        {
          question: "What is a closure in JavaScript?",
          options: [
            "A way to close the browser",
            "A function with access to its outer scope",
            "A type of loop",
            "An error handling mechanism",
          ],
          answer: "A function with access to its outer scope",
        },
      ],
    },
    {
      title: "Backend Development with Node.js & Express",
      slug: "backend-nodejs-express",
      description:
        "Build robust backend systems using Node.js, Express, and REST principles.",
      instructorId: instructors[1],
      price: 6999,
      lessons: [
        "Node.js Architecture",
        "Express Setup",
        "Routing & Middleware",
        "Authentication & Authorization",
        "Working with Databases",
        "Error Handling",
        "File Uploads",
        "Security Best Practices",
        "API Documentation",
        "Final Project: Production API",
      ],
      quizzes: [
        {
          question: "What is Node.js primarily used for?",
          options: [
            "Frontend development",
            "Mobile app development",
            "Server-side JavaScript",
            "Database management",
          ],
          answer: "Server-side JavaScript",
        },
        {
          question: "Which method is used to start an Express server?",
          options: [
            "server.start()",
            "app.listen()",
            "express.run()",
            "server.listen()",
          ],
          answer: "app.listen()",
        },
        {
          question: "What is middleware in Express?",
          options: [
            "Database connector",
            "Functions that have access to request and response objects",
            "Template engine",
            "Error handler only",
          ],
          answer: "Functions that have access to request and response objects",
        },
        {
          question: "Which HTTP method is used to update a resource?",
          options: ["GET", "POST", "PUT", "DELETE"],
          answer: "PUT",
        },
        {
          question: "What does REST stand for?",
          options: [
            "Remote Server Transfer",
            "Representational State Transfer",
            "Rapid Execution Service Tool",
            "Request-Response State Transfer",
          ],
          answer: "Representational State Transfer",
        },
        {
          question:
            "Which package is commonly used for authentication in Node.js?",
          options: ["bcrypt", "jsonwebtoken", "passport", "All of the above"],
          answer: "All of the above",
        },
      ],
    },
    {
      title: "Database Design with PostgreSQL",
      slug: "database-design-postgresql",
      description:
        "Learn relational database design, indexing strategies, and performance tuning.",
      instructorId: instructors[0],
      price: 5499,
      lessons: [
        "Relational Database Concepts",
        "SQL Fundamentals",
        "Schema Design",
        "Constraints & Relationships",
        "Indexing Strategies",
        "Query Optimization",
        "Transactions",
        "Stored Procedures",
        "Backup & Recovery",
        "Database Capstone Project",
      ],
      quizzes: [
        {
          question: "What does SQL stand for?",
          options: [
            "Structured Query Language",
            "Simple Query Language",
            "Standard Query Language",
            "System Query Language",
          ],
          answer: "Structured Query Language",
        },
        {
          question: "Which SQL statement is used to retrieve data?",
          options: ["INSERT", "UPDATE", "SELECT", "DELETE"],
          answer: "SELECT",
        },
        {
          question: "What is a primary key?",
          options: [
            "A key to open the database",
            "A unique identifier for each row",
            "A foreign key reference",
            "An index on a table",
          ],
          answer: "A unique identifier for each row",
        },
        {
          question: "What does JOIN do in SQL?",
          options: [
            "Connects two databases",
            "Combines rows from two or more tables",
            "Joins two queries",
            "Creates a new table",
          ],
          answer: "Combines rows from two or more tables",
        },
        {
          question:
            "Which constraint ensures all values in a column are unique?",
          options: ["PRIMARY KEY", "FOREIGN KEY", "UNIQUE", "CHECK"],
          answer: "UNIQUE",
        },
        {
          question: "What is an index used for?",
          options: [
            "To create a table",
            "To speed up data retrieval",
            "To delete data",
            "To backup data",
          ],
          answer: "To speed up data retrieval",
        },
      ],
    },
    {
      title: "Data Structures and Algorithms",
      slug: "data-structures-algorithms",
      description:
        "Master core DSA concepts used in software engineering and interviews.",
      instructorId: instructors[0],
      price: 6999,
      lessons: [
        "Complexity Analysis",
        "Arrays and Strings",
        "Linked Lists",
        "Stacks and Queues",
        "Trees and Binary Search Trees",
        "Graphs",
        "Sorting Algorithms",
        "Dynamic Programming",
        "Greedy Algorithms",
        "Algorithm Practice Session",
      ],
      quizzes: [
        {
          question:
            "What is the time complexity of accessing an element in an array by index?",
          options: ["O(1)", "O(n)", "O(log n)", "O(n²)"],
          answer: "O(1)",
        },
        {
          question: "Which data structure uses LIFO (Last In First Out)?",
          options: ["Queue", "Stack", "Array", "Tree"],
          answer: "Stack",
        },
        {
          question: "What is a linked list?",
          options: [
            "A list of links",
            "A linear data structure where elements are stored in nodes",
            "A type of array",
            "A sorted collection",
          ],
          answer: "A linear data structure where elements are stored in nodes",
        },
        {
          question:
            "Which sorting algorithm has the best average time complexity?",
          options: [
            "Bubble Sort",
            "Quick Sort",
            "Selection Sort",
            "Insertion Sort",
          ],
          answer: "Quick Sort",
        },
        {
          question: "What is a binary search tree?",
          options: [
            "A tree with two branches",
            "A tree where left child is smaller and right child is larger than parent",
            "A binary tree with search capability",
            "A sorted array",
          ],
          answer:
            "A tree where left child is smaller and right child is larger than parent",
        },
        {
          question: "What does BFS stand for in graph traversal?",
          options: [
            "Best First Search",
            "Breadth First Search",
            "Binary First Search",
            "Backward First Search",
          ],
          answer: "Breadth First Search",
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
