"use client";

import { useCallback, useState } from "react";
import useRequest from "./useRequest";
import { CommunityAPI } from "@/lib/api/community.api";
import type { ApiResponse } from "@/lib/http";
import {
  CreateCommentDTO,
  CreatePostDTO,
} from "@/lib/schemas/community.schema";
import { CommunityPost } from "@/lib/types/community.types";

function useCommunity() {
  const { run, loading, error } = useRequest();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [feed, setFeed] = useState<CommunityPost[]>([]);

  const fetchCoursePosts = useCallback(
    async (courseId: string) => {
      const res = await run<ApiResponse<CommunityPost[]>>(() =>
        CommunityAPI.getCoursePosts(courseId),
      );
      if (!res) return null;

      setPosts(res.data);
      return res.data;
    },
    [run],
  );

  const fetchFeed = useCallback(async () => {
    const res = await run<ApiResponse<CommunityPost[]>>(() =>
      CommunityAPI.getFeed(),
    );
    if (!res) return null;

    setFeed(res.data);
    return res.data;
  }, [run]);

  const createPost = useCallback(
    async (courseId: string, data: CreatePostDTO) => {
      const res = await run<ApiResponse<CommunityPost>>(() =>
        CommunityAPI.createPost(courseId, data),
      );
      if (!res) return null;

      setPosts((prev) => [res.data, ...prev]);
      setFeed((prev) => [res.data, ...prev]);
      return res.data;
    },
    [run],
  );

  const deletePost = useCallback(
    async (postId: string) => {
      const res = await run<ApiResponse<void>>(() =>
        CommunityAPI.deletePost(postId),
      );
      if (!res) return false;

      setPosts((prev) => prev.filter((post) => post.id !== postId));
      setFeed((prev) => prev.filter((post) => post.id !== postId));
      return true;
    },
    [run],
  );

  const toggleLike = useCallback(
    async (postId: string) => {
      const res = await run<ApiResponse<{ liked: boolean; likeCount: number }>>(
        () => CommunityAPI.toggleLike(postId),
      );
      if (!res) return null;

      const apply = (post: CommunityPost) =>
        post.id === postId
          ? {
              ...post,
              likedByMe: res.data.liked,
              likeCount: res.data.likeCount,
            }
          : post;

      setPosts((prev) => prev.map(apply));
      setFeed((prev) => prev.map(apply));
      return res.data;
    },
    [run],
  );

  const addComment = useCallback(
    async (postId: string, data: CreateCommentDTO) => {
      const res = await run<ApiResponse<CommunityPost["comments"][number]>>(
        () => CommunityAPI.addComment(postId, data),
      );
      if (!res) return null;

      const apply = (post: CommunityPost) =>
        post.id === postId
          ? {
              ...post,
              comments: [...post.comments, res.data],
              commentCount: post.commentCount + 1,
            }
          : post;

      setPosts((prev) => prev.map(apply));
      setFeed((prev) => prev.map(apply));
      return res.data;
    },
    [run],
  );

  const deleteComment = useCallback(
    async (commentId: string, postId: string) => {
      const res = await run<ApiResponse<void>>(() =>
        CommunityAPI.deleteComment(commentId),
      );
      if (!res) return false;

      const apply = (post: CommunityPost) =>
        post.id === postId
          ? {
              ...post,
              comments: post.comments.filter(
                (comment) => comment.id !== commentId,
              ),
              commentCount: Math.max(0, post.commentCount - 1),
            }
          : post;

      setPosts((prev) => prev.map(apply));
      setFeed((prev) => prev.map(apply));
      return true;
    },
    [run],
  );

  return {
    posts,
    feed,
    loading,
    error,
    fetchCoursePosts,
    fetchFeed,
    createPost,
    deletePost,
    toggleLike,
    addComment,
    deleteComment,
  };
}

export default useCommunity;
