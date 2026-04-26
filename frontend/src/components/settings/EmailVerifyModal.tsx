"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, Loader2 } from "lucide-react";
import React, { useState } from "react";

interface EmailVerifyModalProps {
  open: boolean;
  email?: string;
  onVerify: (email: string) => Promise<boolean>;
  onOpenChange: (open: boolean) => void;
}

export default function EmailVerifyModal({
  open,
  email: initialEmail = "",
  onVerify,
  onOpenChange,
}: EmailVerifyModalProps) {
  const [email, setEmail] = useState(initialEmail);
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (!email.trim()) return;

    setLoading(true);
    try {
      await onVerify(email);
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    setEmail(initialEmail);
  }, [initialEmail]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Mail className="h-5 w-5 text-primary" />
            Verify Email
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />

          <Button
            onClick={handleVerify}
            disabled={loading || !email.trim()}
            className="w-full"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Send Verification Link"
            )}
          </Button>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
