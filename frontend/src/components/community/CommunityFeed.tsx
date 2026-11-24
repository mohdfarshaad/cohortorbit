"use client";

import { useState } from "react";
import {
  Heart,
  Loader2,
  MessageCircle,
  Send,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { CommunityPost } from "@/lib/types/community.types";
import { Role } from "@/lib/types/user.types";

interface CommunityFeedProps {
  posts: CommunityPost[];
  currentUserId?: string;
  currentUserRole?: Role;
  instructorId?: string;
  loading?: boolean;
  error?: string | null;
  showComposer?: boolean;
  onCreatePost?: (content: string) => Promise<unknown>;
  onToggleLike?: (postId: string) => Promise<unknown>;
  onAddComment?: (postId: string, content: string) => Promise<unknown>;
  onDeletePost?: (postId: string) => Promise<unknown>;
  onDeleteComment?: (commentId: string, postId: string) => Promise<unknown>;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatDate(value: string) {
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function CommunityFeed({
  posts,
  currentUserId,
  currentUserRole,
  instructorId,
  loading = false,
  error,
  showComposer = true,
  onCreatePost,
  onToggleLike,
  onAddComment,
  onDeletePost,
  onDeleteComment,
}: CommunityFeedProps) {
  const [content, setContent] = useState("");
  const [posting, setPosting] = useState(false);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>(
    {},
  );
  const [commentingOn, setCommentingOn] = useState<string | null>(null);

  const handlePost = async () => {
    const value = content.trim();
    if (!value || !onCreatePost) return;

    setPosting(true);
    const result = await onCreatePost(value);
    setPosting(false);

    if (result) {
      setContent("");
      toast.success("Posted to the community");
    } else {
      toast.error("Your post could not be shared");
    }
  };

  const handleComment = async (postId: string) => {
    const value = commentDrafts[postId]?.trim();
    if (!value || !onAddComment) return;

    setCommentingOn(postId);
    const result = await onAddComment(postId, value);
    setCommentingOn(null);

    if (result) {
      setCommentDrafts((prev) => ({ ...prev, [postId]: "" }));
    } else {
      toast.error("Comment could not be added");
    }
  };

  const canDeletePost = (post: CommunityPost) =>
    post.authorId === currentUserId ||
    currentUserRole === Role.ADMIN ||
    instructorId === currentUserId;

  return (
    <div className="space-y-5">
      {showComposer && onCreatePost && (
        <Card>
          <CardContent className="space-y-3 p-4">
            <Textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Share an update, ask a question, or help a peer..."
              rows={3}
              maxLength={5000}
            />
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                Be kind and keep it relevant to this course.
              </p>
              <Button
                onClick={handlePost}
                disabled={posting || !content.trim()}
                size="sm"
              >
                {posting ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <Send className="mr-2 size-4" />
                )}
                Post
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {error && (
        <Card>
          <CardContent className="p-4 text-sm text-destructive">
            {error}
          </CardContent>
        </Card>
      )}

      {loading && posts.length === 0 ? (
        <Card>
          <CardContent className="flex items-center justify-center gap-2 p-10 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Loading community...
          </CardContent>
        </Card>
      ) : posts.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-2 p-10 text-center">
            <MessageCircle className="size-8 text-muted-foreground" />
            <p className="font-medium">No posts yet</p>
            <p className="text-sm text-muted-foreground">
              Start the conversation and say hello.
            </p>
          </CardContent>
        </Card>
      ) : (
        posts.map((post) => (
          <Card key={post.id}>
            <CardContent className="space-y-4 p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <Avatar className="size-9">
                  <AvatarImage src={post.author.avatarUrl || undefined} />
                  <AvatarFallback>
                    {initials(post.author.fullName)}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold">
                      {post.author.fullName}
                    </span>
                    {post.author.role === Role.INSTRUCTOR && (
                      <Badge variant="secondary" className="text-[10px]">
                        Instructor
                      </Badge>
                    )}
                    {post.course && (
                      <Badge variant="outline" className="text-[10px]">
                        {post.course.title}
                      </Badge>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {formatDate(post.createdAt)}
                    </span>
                  </div>

                  <p className="mt-2 whitespace-pre-line text-sm leading-6">
                    {post.content}
                  </p>
                </div>

                {onDeletePost && canDeletePost(post) && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground hover:text-destructive"
                    onClick={async () => {
                      const removed = await onDeletePost(post.id);
                      if (removed) toast.success("Post removed");
                    }}
                    aria-label="Delete post"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-4 border-t pt-3 text-sm">
                <Button
                  variant="ghost"
                  size="sm"
                  className={
                    post.likedByMe
                      ? "text-rose-600 hover:text-rose-600"
                      : "text-muted-foreground"
                  }
                  onClick={() => void onToggleLike?.(post.id)}
                >
                  <Heart
                    className={`mr-1.5 size-4 ${
                      post.likedByMe ? "fill-current" : ""
                    }`}
                  />
                  {post.likeCount}
                </Button>

                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <MessageCircle className="size-4" />
                  {post.commentCount}
                </span>
              </div>

              {post.comments.length > 0 && (
                <div className="space-y-3 rounded-lg bg-muted/40 p-3">
                  {post.comments.map((comment) => (
                    <div key={comment.id} className="flex items-start gap-2">
                      <Avatar className="size-7">
                        <AvatarImage
                          src={comment.author.avatarUrl || undefined}
                        />
                        <AvatarFallback className="text-[10px]">
                          {initials(comment.author.fullName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold">
                            {comment.author.fullName}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {formatDate(comment.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1 whitespace-pre-line text-sm">
                          {comment.content}
                        </p>
                      </div>
                      {onDeleteComment &&
                        (comment.authorId === currentUserId ||
                          currentUserRole === Role.ADMIN ||
                          instructorId === currentUserId) && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7 text-muted-foreground hover:text-destructive"
                            onClick={async () => {
                              const removed = await onDeleteComment(
                                comment.id,
                                post.id,
                              );
                              if (removed) toast.success("Comment removed");
                            }}
                            aria-label="Delete comment"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        )}
                    </div>
                  ))}
                </div>
              )}

              {onAddComment && (
                <div className="flex items-start gap-2">
                  <Textarea
                    value={commentDrafts[post.id] ?? ""}
                    onChange={(event) =>
                      setCommentDrafts((prev) => ({
                        ...prev,
                        [post.id]: event.target.value,
                      }))
                    }
                    placeholder="Write a comment..."
                    rows={1}
                    className="min-h-9 resize-none"
                    maxLength={2000}
                  />
                  <Button
                    size="icon"
                    disabled={
                      commentingOn === post.id ||
                      !commentDrafts[post.id]?.trim()
                    }
                    onClick={() => void handleComment(post.id)}
                    aria-label="Send comment"
                  >
                    {commentingOn === post.id ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Send className="size-4" />
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
