import { BRAND_NAME } from "@/config/brand";
import { GraduationCap } from "lucide-react";

function Footer() {
  return (
    <footer className="border-t bg-background px-6 py-12">
      <div className="mx-auto max-w-7xl grid gap-10 md:grid-cols-3">
        {/* Brand */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 font-semibold text-lg">
            <GraduationCap className="h-5 w-5 text-primary" />
            {BRAND_NAME}
          </div>
          <p className="text-sm text-muted-foreground max-w-xs">
            Courses, cohorts, and live learning with instructors who do the
            work.
          </p>
        </div>

        {/* Links */}
        <div className="flex flex-col gap-3 text-sm">
          <span className="font-medium">Company</span>
          <a className="text-muted-foreground hover:text-primary transition-colors">
            Privacy
          </a>
          <a className="text-muted-foreground hover:text-primary transition-colors">
            Terms
          </a>
          <a className="text-muted-foreground hover:text-primary transition-colors">
            Support
          </a>
        </div>

        {/* Meta */}
        <div className="flex flex-col gap-3 text-sm md:items-end">
          <p className="text-muted-foreground">© 2026 Zyverse Inc.</p>
          <p className="text-muted-foreground">All rights reserved.</p>
          <p className="text-muted-foreground">
            Powered by{" "}
            <a
              href="https://zyverce.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary font-medium hover:underline"
            >
              zyverce.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
