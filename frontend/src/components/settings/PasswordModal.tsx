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
import { Label } from "@/components/ui/label";
import { Lock, Shield } from "lucide-react";

interface PasswordModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  oldPassword: string;
  newPassword: string;
  setOldPassword: (value: string) => void;
  setNewPassword: (value: string) => void;
  onChange: () => void;
  loading: boolean;
}

export default function PasswordModal({
  open,
  onOpenChange,
  oldPassword,
  newPassword,
  setOldPassword,
  setNewPassword,
  onChange,
  loading,
}: PasswordModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-106.25">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Lock className="h-5 w-5 text-green-500" />
            Change Password
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label
              htmlFor="current-password"
              className="flex items-center gap-2"
            >
              <Lock className="h-4 w-4 text-muted-foreground" />
              Current Password
            </Label>
            <Input
              id="current-password"
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="new-password" className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-muted-foreground" />
              New Password
            </Label>
            <Input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              Password must be at least 8 characters long
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={onChange}
            disabled={loading}
            className="bg-green-600 hover:bg-green-700"
          >
            {loading ? "Updating..." : "Update Password"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
