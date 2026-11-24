"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import useCreator from "@/hooks/useCreator";
import { UpdateCreatorProfileDTO } from "@/lib/schemas/user.schema";
import { User } from "@/lib/types/user.types";

interface CreatorProfileFormProps {
  profile: User;
  onUpdated?: () => void | Promise<void>;
}

export function CreatorProfileForm({
  profile,
  onUpdated,
}: CreatorProfileFormProps) {
  const { updateCreatorProfile } = useCreator();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<UpdateCreatorProfileDTO>({
    fullName: profile.fullName ?? "",
    bio: profile.bio ?? "",
    websiteUrl: profile.websiteUrl ?? "",
    twitterUrl: profile.twitterUrl ?? "",
    linkedinUrl: profile.linkedinUrl ?? "",
    githubUrl: profile.githubUrl ?? "",
    youtubeUrl: profile.youtubeUrl ?? "",
  });

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    const result = await updateCreatorProfile(form);
    setSaving(false);

    if (!result) {
      toast.error("Creator profile could not be saved");
      return;
    }

    toast.success("Creator profile saved");
    await onUpdated?.();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Creator profile</CardTitle>
        <p className="text-sm text-muted-foreground">
          This is what learners see on your public creator page.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="creator-full-name">Display name</Label>
            <Input
              id="creator-full-name"
              name="fullName"
              value={form.fullName ?? ""}
              onChange={handleChange}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="creator-bio">Bio</Label>
            <Textarea
              id="creator-bio"
              name="bio"
              value={form.bio ?? ""}
              onChange={handleChange}
              rows={4}
              maxLength={1500}
              placeholder="Tell learners what you teach, who you help, and what you're building."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["websiteUrl", "Website"],
              ["youtubeUrl", "YouTube"],
              ["twitterUrl", "X / Twitter"],
              ["linkedinUrl", "LinkedIn"],
              ["githubUrl", "GitHub"],
            ].map(([name, label]) => (
              <div className="grid gap-2" key={name}>
                <Label htmlFor={`creator-${name}`}>{label}</Label>
                <Input
                  id={`creator-${name}`}
                  name={name}
                  type="url"
                  value={(form[name as keyof UpdateCreatorProfileDTO] as string) ?? ""}
                  onChange={handleChange}
                  placeholder={`https://${name.replace("Url", "")}.com/your-handle`}
                />
              </div>
            ))}
          </div>

          <Button type="submit" disabled={saving}>
            {saving ? (
              <Loader2 className="mr-2 size-4 animate-spin" />
            ) : (
              <Save className="mr-2 size-4" />
            )}
            Save creator profile
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
