import { BadgeCheck } from "lucide-react";
import clsx from "clsx";
import { Badge } from "../ui/badge";

interface PublishBadgeProps {
  title: string;
  isPublish?: boolean;
}

function PublishBadge({ title, isPublish }: PublishBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={clsx(
        "flex items-center gap-1",
        isPublish
          ? "border-green-200 bg-green-50 text-green-700 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-400"
          : "border-border bg-muted text-muted-foreground",
      )}
    >
      <BadgeCheck className="w-4 h-4" />
      {title}
    </Badge>
  );
}

export default PublishBadge;
