import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface VideoDialogProps {
  title: string;
  videoUrl: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function VideoPreviewDialog({
  title,
  videoUrl,
  open,
  onOpenChange,
}: VideoDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="w-[95vw] max-w-[95vw] sm:max-w-lg! md:max-w-2xl! lg:max-w-4xl! xl:max-w-5xl!">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>Video preview dialog</AlertDialogDescription>
        </AlertDialogHeader>

        <div className="mt-2">
          <video
            src={videoUrl}
            controls
            autoPlay
            controlsList="nodownload"
            className="w-full max-h-[60vh] rounded-lg"
          />
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>Close</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
