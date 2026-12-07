"use client";

import { Item } from "@/components/ui/item";
import { PlayCircle } from "lucide-react";
import Image from "next/image";
import { ReactNode, useState } from "react";
import { VideoPreviewDialog } from "./VideoPreviewDialog";

interface LessonItemProps {
  id: string;
  title: string;
  description?: string | null;
  order: number;
  videoUrl?: string | null;
  actions?: ReactNode;
}

export function LessonItem({
  id,
  title,
  description,
  order,
  videoUrl,
  actions,
}: LessonItemProps) {
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  const isDirectVideo = Boolean(
    videoUrl && /\.(mp4|mov|webm)(\?|#|$)/i.test(videoUrl),
  );

  const getThumbnail = (url?: string | null) => {
    if (!url || !isDirectVideo) return null;

    return url
      .replace("/video/upload/", "/video/upload/so_1/")
      .replace(/\.(mp4|mov|webm)$/, ".jpg");
  };

  const thumbnailUrl = getThumbnail(videoUrl);

  return (
    <>
      <Item
        variant="outline"
        className="group cursor-pointer overflow-hidden rounded-xl transition hover:shadow-xl"
        onClick={() => {
          if (isDirectVideo) setIsVideoModalOpen(true);
        }}
      >
        <div className="flex items-center justify-between w-full gap-2 md:gap-4 p-2 md:p-4">
          {/* Thumbnail - Smaller on mobile */}
          <div className="relative w-20 h-16 md:w-40 md:h-24 shrink-0 overflow-hidden rounded-md bg-muted">
            {thumbnailUrl ? (
              <Image
                src={thumbnailUrl}
                alt={title}
                fill
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <PlayCircle className="h-5 w-5 md:h-8 md:w-8 text-muted-foreground/50" />
              </div>
            )}
          </div>

          {/* Content - Responsive text sizes */}
          <div className="flex-1 min-w-0">
            <h3 className="text-sm md:text-base font-semibold truncate">
              {order}. {title}
            </h3>
            <p className="text-xs md:text-sm text-muted-foreground line-clamp-2">
              {description}
            </p>
          </div>

          {/* Actions - Responsive spacing */}
          {actions && (
            <div
              className="flex shrink-0 gap-1 md:gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              {actions}
            </div>
          )}
        </div>
      </Item>

      {isDirectVideo && videoUrl && (
        <VideoPreviewDialog
          title={title}
          videoUrl={videoUrl}
          open={isVideoModalOpen}
          onOpenChange={setIsVideoModalOpen}
        />
      )}
    </>
  );
}
