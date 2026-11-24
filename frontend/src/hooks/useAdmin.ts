"use client";

import { useCallback, useState } from "react";
import useRequest from "./useRequest";
import { AdminAPI } from "@/lib/api/admin.api";
import type { ApiResponse } from "@/lib/http";
import { AdminAnalytics, AdminUser } from "@/lib/types/admin.types";
import { Role } from "@/lib/types/user.types";

function useAdmin() {
  const { run, loading, error } = useRequest();
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);

  const fetchAnalytics = useCallback(async () => {
    const res = await run<ApiResponse<AdminAnalytics>>(() =>
      AdminAPI.getAnalytics(),
    );
    if (!res) return null;

    setAnalytics(res.data);
    return res.data;
  }, [run]);

  const fetchUsers = useCallback(
    async (params?: { search?: string; role?: string }) => {
      const res = await run<ApiResponse<AdminUser[]>>(() =>
        AdminAPI.getUsers(params),
      );
      if (!res) return null;

      setUsers(res.data);
      return res.data;
    },
    [run],
  );

  const updateUserStatus = useCallback(
    async (userId: string, isActive: boolean) => {
      const res = await run<ApiResponse<AdminUser>>(() =>
        AdminAPI.updateUserStatus(userId, isActive),
      );
      if (!res) return null;

      setUsers((prev) =>
        prev.map((user) =>
          user.id === userId ? { ...user, isActive: res.data.isActive } : user,
        ),
      );
      return res.data;
    },
    [run],
  );

  const updateUserRole = useCallback(
    async (userId: string, role: Role) => {
      const res = await run<ApiResponse<AdminUser>>(() =>
        AdminAPI.updateUserRole(userId, role),
      );
      if (!res) return null;

      setUsers((prev) =>
        prev.map((user) =>
          user.id === userId ? { ...user, role: res.data.role } : user,
        ),
      );
      return res.data;
    },
    [run],
  );

  return {
    analytics,
    users,
    loading,
    error,
    fetchAnalytics,
    fetchUsers,
    updateUserStatus,
    updateUserRole,
  };
}

export default useAdmin;
