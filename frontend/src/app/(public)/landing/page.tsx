"use client";

import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  PlayCircle,
  Trophy,
  ArrowRight,
  Sparkles,
  GraduationCap,
  MapPin,
  Phone,
  Mail,
  Send,
} from "lucide-react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Image from "next/image";
import useCourses from "@/hooks/useCourses";
import Link from "next/link";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import Footer from "@/components/Footer";
import { Course } from "@/lib/types/course.types";
import { toast } from "sonner";

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

const staggerContainer = {
  animate: {
    transition: { staggerChildren: 0.1 },
  },
};

export default function StudentLandingPage() {
  const router = useRouter();
  const { courses, fetchAllCourses } = useCourses();

  useEffect(() => {
    fetchAllCourses();
  }, [fetchAllCourses]);

  return (
    <div className="min-h-screen selection:bg-primary/20">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span>
              Cohort<span className="text-primary">Orbit</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#courses" className="hover:text-primary transition-colors">
              Courses
            </a>
            <a href="#about" className="hover:text-primary transition-colors">
              About
            </a>
            <a href="#contact" className="hover:text-primary transition-colors">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              onClick={() => router.push("/login")}
              className="hidden sm:flex"
            >
              Sign In
            </Button>
            <Button
              onClick={() => router.push("/register")}
              className="rounded-full"
            >
              Join for Free
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="hero" className="relative px-6 pt-20 pb-32 md:pt-32">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial="initial"
            animate="animate"
            variants={staggerContainer}
            className="grid gap-12 lg:grid-cols-2 lg:items-center"
          >
            <div className="space-y-8 text-center lg:text-left">
              <motion.div variants={fadeIn}>
                <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
                  <Sparkles className="h-4 w-4" />
                  The future of social learning is here
                </span>
              </motion.div>

              <motion.h1
                variants={fadeIn}
                className="text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl lg:leading-[1.1]"
              >
                Learn faster, <br />
                <span className="bg-linear-to-r from-primary to-blue-500 bg-clip-text text-transparent">
                  together.
                </span>
              </motion.h1>

              <motion.p
                variants={fadeIn}
                className="mx-auto max-w-xl text-lg text-muted-foreground lg:mx-0"
              >
                Stop learning in isolation. Join elite cohorts, collaborate with
                peers, and master high-demand skills with real-world projects.
              </motion.p>

              <motion.div
                variants={fadeIn}
                className="flex flex-wrap justify-center gap-4 lg:justify-start"
              >
                <Button
                  size="lg"
                  onClick={() => router.push("/register")}
                  className="h-14 rounded-full px-8 text-lg shadow-xl shadow-primary/20"
                >
                  Explore Courses
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </motion.div>
            </div>

            <motion.div variants={fadeIn} className="relative">
              {/* Glow Effect */}
              <div className="absolute -inset-1 rounded-[2.5rem] bg-linear-to-tr from-primary to-blue-600 opacity-20 blur-3xl" />

              <Card className="relative overflow-hidden border-none bg-card/50 backdrop-blur-sm shadow-2xl rounded-[2.5rem]">
                <CardContent className="p-3">
                  {/* Container with defined aspect ratio */}
                  <div className="relative aspect-video w-full overflow-hidden rounded-[2rem] bg-muted">
                    <Image
                      src="/images/react.jpg"
                      alt="Course Preview"
                      width={800}
                      height={450}
                      className="absolute inset-0 h-full w-full object-cover z-0"
                      priority
                    />

                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 z-10 hover:bg-black/40 transition-colors cursor-pointer group">
                      <PlayCircle className="h-20 w-20 text-white/70 group-hover:text-white group-hover:scale-110 transition-all" />
                    </div>
                  </div>

                  <div className="absolute top-10 -left-6 hidden md:block">
                    <motion.div
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 4, repeat: Infinity }}
                      className="bg-card border rounded-2xl p-4 shadow-xl flex items-center gap-3"
                    >
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                        <Trophy className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Course Completed
                        </p>
                        <p className="font-bold text-sm">Fullstack Mastery</p>
                      </div>
                    </motion.div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Courses Section */}
      <section id="courses" className="py-20 px-6">
        <div className="mx-auto max-w-7xl space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="text-3xl font-bold tracking-tight">
                Popular Courses
              </h2>
              <span className="inline-flex items-center justify-center px-2.5 py-0.5 text-sm font-medium bg-primary/10 text-primary rounded-full">
                {courses.length}
              </span>
            </div>
            <Link href="/register">
              <Button variant="ghost" className="gap-2">
                See All <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <CourseCarousel courses={courses} />
        </div>
      </section>

      {/* About Us Section */}
      <section id="about" className="py-24 px-6 border-t border-border/50">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div className="space-y-6">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                We&apos;re building the best place for students to grow.
              </h2>
              <p className="text-lg text-muted-foreground">
                Cohort Orbit was founded on a simple idea: learning is more
                effective when it&apos;s social. Our platform connects ambitious
                learners with expert mentors and a community of peers who push
                each other to succeed.
              </p>
              <div className="grid grid-cols-2 gap-6 pt-4">
                <div>
                  <h4 className="text-3xl font-bold text-primary">95%</h4>
                  <p className="text-sm text-muted-foreground">
                    Completion Rate
                  </p>
                </div>
                <div>
                  <h4 className="text-3xl font-bold text-primary">50k+</h4>
                  <p className="text-sm text-muted-foreground">
                    Active Learners
                  </p>
                </div>
              </div>
            </div>
            <div className="relative aspect-video rounded-3xl bg-muted overflow-hidden border">
              {/* Add an About Us image here */}
              <div className="absolute inset-0 flex items-center justify-center text-muted-foreground italic">
                Join the movement.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="py-24 px-6 bg-muted/30">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Get in Touch
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Have questions about a cohort? Our team is here to help you
              navigate your learning journey.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            {/* Contact Form */}
            <Card className="border-none shadow-lg bg-card">
              <CardContent className="p-8">
                <form
                  className="space-y-6"
                  onSubmit={(e) => e.preventDefault()}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Full Name</label>
                      <input
                        type="text"
                        placeholder=""
                        className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:outline-hidden focus:ring-2 focus:ring-primary/50 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        Email Address
                      </label>
                      <input
                        type="email"
                        placeholder=""
                        className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:outline-hidden focus:ring-2 focus:ring-primary/50 transition-all"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Message</label>
                    <textarea
                      rows={4}
                      placeholder="How can we help you?"
                      className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:outline-hidden focus:ring-2 focus:ring-primary/50 transition-all resize-none"
                    />
                  </div>
                  <Button
                    className="w-full h-12 rounded-xl gap-2 text-base"
                    onClick={() => {
                      toast.success("Message Send");
                    }}
                  >
                    Send Message <Send className="h-4 w-4" />
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Contact Info */}
            <div className="space-y-8 lg:pl-12">
              <div className="flex gap-4">
                <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Mail className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-bold text-lg">Email Us</h4>
                  <a
                    href="mailto:support@cohortorbit.com"
                    className="text-primary font-medium hover:underline"
                  >
                    support@cohortorbit.zyverse.com
                  </a>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Phone className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-bold text-lg">Call Support</h4>
                  <p className="text-muted-foreground">
                    Mon-Fri from 9am to 6pm EST.
                  </p>
                  <p className="text-foreground font-medium">
                    +1 (555) 000-0000
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <MapPin className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-bold text-lg">Office</h4>
                  <p className="text-muted-foreground">
                    Come say hi at our headquarters.
                  </p>
                  <p className="text-foreground font-medium">
                    123 Tech Plaza, Suite 400
                    <br />
                    San Francisco, CA 94103
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export function CourseCarousel({ courses }: { courses: Course[] }) {
  return (
    <div className="space-y-4">
      <div className="block lg:hidden">
        <ScrollArea className="h-125 w-full">
          <div className="flex flex-col gap-4">
            {courses.map((course) => (
              <div key={course.id} className="w-full">
                <Card className="flex flex-col overflow-hidden hover:shadow-md transition">
                  <div className="relative aspect-video w-full">
                    <Image
                      src={
                        course.thumbnailUrl ||
                        "/images/thumbnail_placeholder.jpeg"
                      }
                      alt={course.title}
                      fill
                      className="object-cover"
                    />
                  </div>

                  <CardContent className="p-3 space-y-2">
                    <h3 className="text-sm font-semibold line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {course.description}
                    </p>
                  </CardContent>

                  <CardFooter className="mt-auto p-3 pt-0">
                    <Link
                      href={`/learn/catalog/${course.slug}`}
                      className="w-full"
                    >
                      <Button className="w-full text-sm" size="sm">
                        Enroll Now
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              </div>
            ))}
          </div>
          <ScrollBar orientation="vertical" />
        </ScrollArea>
      </div>

      <div className="hidden lg:block w-full overflow-x-auto">
        <div className="flex gap-6 pb-4 min-w-min">
          {courses.map((course) => (
            <div
              key={course.id}
              className="flex-none w-70 md:w-75 lg:w-[320px]"
            >
              <Card className="h-full flex flex-col overflow-hidden hover:shadow-md transition">
                <div className="relative aspect-video w-full">
                  <Image
                    src={
                      course.thumbnailUrl ||
                      "/images/thumbnail_placeholder.jpeg"
                    }
                    alt={course.title}
                    fill
                    className="object-cover"
                  />
                </div>

                <CardContent className="p-4 space-y-2">
                  <h3 className="text-base font-semibold line-clamp-2">
                    {course.title}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {course.description}
                  </p>
                </CardContent>

                <CardFooter className="mt-auto p-4 pt-0">
                  <Link
                    href={`/learn/catalog/${course.slug}`}
                    className="w-full"
                  >
                    <Button className="w-full">Enroll Now</Button>
                  </Link>
                </CardFooter>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
