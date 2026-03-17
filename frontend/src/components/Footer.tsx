import { GraduationCap } from "lucide-react";

function Footer() {
  return (
    <footer className="border-t py-12 px-6">
      <div className="mx-auto max-w-7xl flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-2 font-bold opacity-80">
          <GraduationCap className="h-5 w-5 text-primary" />
          Cohort Orbit
        </div>
        <p className="text-sm text-muted-foreground">
          © 2026 Cohort Orbit Inc. All rights reserved.
        </p>
        <div className="flex gap-8 text-sm font-medium">
          <a
            href="#"
            className="text-muted-foreground hover:text-primary transition-colors"
          >
            Privacy
          </a>
          <a
            href="#"
            className="text-muted-foreground hover:text-primary transition-colors"
          >
            Terms
          </a>
          <a
            href="#"
            className="text-muted-foreground hover:text-primary transition-colors"
          >
            Support
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
