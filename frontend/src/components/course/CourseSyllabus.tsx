"use client";

import { Item } from "@/components/ui/item";
import { Lock } from "lucide-react";

interface CourseSyllabusProps {
  id: string;
  title: string;
  description: string;
  order: number;
}

export function CourseSyllabus({
  title,
  description,
  order,
}: CourseSyllabusProps) {
  return (
    <Item
      variant="outline"
      className="group cursor-not-allowed overflow-hidden rounded-xl transition hover:shadow-md opacity-80"
    >
      <div className="flex items-center justify-between w-full gap-4 p-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold truncate">
            {order}. {title}
          </h3>

          <p className="text-sm text-muted-foreground line-clamp-2">
            {description}
          </p>
        </div>
        <Lock className="h-5 w-5 text-muted-foreground shrink-0" />
      </div>
    </Item>
  );
}
