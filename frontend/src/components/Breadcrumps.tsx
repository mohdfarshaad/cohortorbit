"use client";

import { usePathname, useRouter } from "next/navigation";

interface BreadcrumbProps {
  courseTitle?: string;
  courseSlug?: string;
}

function shorten(text: string, max = 24) {
  if (text.length <= max) return text;
  return text.slice(0, max) + "…";
}

export default function Breadcrumbs({
  courseTitle,
  courseSlug,
}: BreadcrumbProps) {
  const pathname = usePathname();
  const router = useRouter();

  const segments = pathname.split("/").filter(Boolean);
  
  const crumbs = segments.map((segment, index) => {
    const path = "/" + segments.slice(0, index + 1).join("/");

    let label = segment;
    if (courseSlug && segment === courseSlug) {
      label = courseTitle || segment;
    } else {
      label = segment.charAt(0).toUpperCase() + segment.slice(1);
    }

    return {
      label: shorten(label),
      path,
      isLast: index === segments.length - 1,
    };
  });

  return (
    <nav aria-label="Breadcrumb" className="hidden md:block">
      <ol className="flex items-center gap-1 text-sm bg-muted/50 px-3 py-1.5 rounded-full">
        {crumbs.map((crumb, index) => (
          <li key={crumb.path} className="flex items-center">
            {!crumb.isLast ? (
              <button
                onClick={() => router.push(crumb.path)}
                className="text-muted-foreground hover:text-foreground transition px-1.5 py-0.5 rounded hover:bg-muted focus:outline-none focus:ring-1 focus:ring-ring"
              >
                {crumb.label}
              </button>
            ) : (
              <span className="font-semibold text-foreground px-1.5 py-0.5">
                {crumb.label}
              </span>
            )}

            {index < crumbs.length - 1 && (
              <span
                className="mx-1 text-muted-foreground select-none"
                aria-hidden="true"
              >
                ›
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
