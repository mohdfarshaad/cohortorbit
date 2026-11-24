"use client";

import { useCallback, useState } from "react";
import useRequest from "./useRequest";
import { UserAPI } from "@/lib/api/user.api";
import type { ApiResponse } from "@/lib/http";
import { UpdateCreatorProfileDTO } from "@/lib/schemas/user.schema";
import { CreatorProfile, CreatorSummary } from "@/lib/types/creator.types";
import { User } from "@/lib/types/user.types";

function useCreator() {
  const { run, loading, error } = useRequest();

  const [creators, setCreators] = useState<CreatorSummary[]>([]);
  const [creator, setCreator] = useState<CreatorProfile | null>(null);

  const fetchCreators = useCallback(
    async (search?: string) => {
      const res = await run<ApiResponse<CreatorSummary[]>>(() =>
        UserAPI.getCreators(search),
      );
      if (!res) return null;

      setCreators(res.data);
      return res.data;
    },
    [run],
  );

  const fetchCreator = useCallback(
    async (creatorId: string) => {
      const res = await run<ApiResponse<CreatorProfile>>(() =>
        UserAPI.getCreatorProfile(creatorId),
      );
      if (!res) return null;

      setCreator(res.data);
      return res.data;
    },
    [run],
  );

  const updateCreatorProfile = useCallback(
    async (dto: UpdateCreatorProfileDTO) => {
      const res = await run<ApiResponse<User>>(() =>
        UserAPI.updateCreatorProfile(dto),
      );
      if (!res) return null;

      return res.data;
    },
    [run],
  );

  return {
    creators,
    creator,
    loading,
    error,
    fetchCreators,
    fetchCreator,
    updateCreatorProfile,
  };
}

export default useCreator;
