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
          ? "bg-green-100 text-green-700 border-green-300"
          : "bg-gray-100 text-gray-600 border-gray-300",
      )}
    >
      <BadgeCheck className="w-4 h-4" />
      {title}
    </Badge>
  );
}

export default PublishBadge;
