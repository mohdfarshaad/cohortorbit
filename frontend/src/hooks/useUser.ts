"use client";

import { useCallback, useState } from "react";
import useRequest from "./useRequest";
import { ApiResponse } from "@/lib/http";
import { UserAPI } from "@/lib/api/user.api";
import { User } from "@/lib/types/user.types";
import { ChangePasswordDTO, UpdateProfileDTO } from "@/lib/schemas/user.schema";

function useUser() {
  const { run, loading, error } = useRequest();

  const [profile, setProfile] = useState<User | null>(null);

  const fetchProfile = useCallback(async () => {
    const res = await run<ApiResponse<User>>(() => UserAPI.getProfile());
    if (!res) return null;

    setProfile(res.data);
    return res.data;
  }, [run]);

  const updateProfile = useCallback(
    async (dto: UpdateProfileDTO) => {
      const res = await run<ApiResponse<boolean>>(() =>
        UserAPI.updateProfile(dto),
      );

      if (!res) return false;

      await fetchProfile();
      return res.data;
    },
    [run, fetchProfile],
  );

  const changePassword = useCallback(
    async (dto: ChangePasswordDTO) => {
      const res = await run<ApiResponse<boolean>>(() =>
        UserAPI.changePassword(dto),
      );

      if (!res) return false;

      return res.data;
    },
    [run],
  );

  const uploadAvatar = useCallback(
    async (formData: FormData) => {
      console.log("hook Form Data", formData.has("avatar"));

      const res = await run<ApiResponse<string>>(() =>
        UserAPI.uploadAvatar(formData),
      );

      if (!res) return null;

      console.log("Avatar Upload res:", res);

      await fetchProfile();
      return res.data;
    },
    [run, fetchProfile],
  );

  const deleteAccount = useCallback(async () => {
    const res = await run<ApiResponse<boolean>>(() => UserAPI.deleteAccount());

    if (!res) return false;

    return res.data;
  }, [run]);

  return {
    profile,
    loading,
    error,
    fetchProfile,
    updateProfile,
    changePassword,
    uploadAvatar,
    deleteAccount,
  };
}

export default useUser;
