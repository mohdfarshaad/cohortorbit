"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { UploadCloud, X } from "lucide-react";
import Image from "next/image";

interface UploadMediaDialogProps {
  open: boolean;
  lessonId: string;
  onOpenChange: (open: boolean) => void;
  type: "image" | "video";
  onConfirm: (lessonId: string, file: File) => Promise<void>;
}

export default function UploadMediaDialog({
  open,
  lessonId,
  onOpenChange,
  type,
  onConfirm,
}: UploadMediaDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const acceptType = type === "image" ? "image/*" : "video/*";

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const resetState = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
  };

  const handleConfirm = async () => {
    if (!file) return;

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("file", file);

      await onConfirm(lessonId, file);

      resetState();
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (loading) return;
    resetState();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            Upload {type === "image" ? "Image" : "Video"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {!file && (
            <label className="flex flex-col items-center justify-center border border-dashed rounded-lg p-6 cursor-pointer hover:bg-muted">
              <UploadCloud className="mb-2 h-6 w-6" />
              <span>Select {type}</span>
              <input
                type="file"
                accept={acceptType}
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          )}

          {preview && (
            <div className="relative">
              {type === "image" ? (
                <Image
                  height={50}
                  width={50}
                  src={preview}
                  alt="preview"
                  className="rounded-md w-full max-h-64 object-cover"
                />
              ) : (
                <video
                  src={preview}
                  controls
                  className="rounded-md w-full max-h-64"
                />
              )}

              {!loading && (
                <button
                  onClick={resetState}
                  className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          )}

          {loading && <Progress value={70} />}
        </div>

        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={!file || loading}>
            {loading ? "Uploading..." : "Upload"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
