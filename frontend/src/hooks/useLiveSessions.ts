"use client";

import { useCallback, useState } from "react";
import useRequest from "./useRequest";
import { LiveSessionAPI } from "@/lib/api/liveSession.api";
import type { ApiResponse } from "@/lib/http";
import {
  CreateLiveSessionDTO,
  UpdateLiveSessionDTO,
} from "@/lib/schemas/liveSession.schema";
import { LiveSession } from "@/lib/types/liveSession.types";

function useLiveSessions() {
  const { run, loading, error } = useRequest();
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [session, setSession] = useState<LiveSession | null>(null);

  const fetchUpcoming = useCallback(async () => {
    const res = await run<ApiResponse<LiveSession[]>>(() =>
      LiveSessionAPI.getUpcoming(),
    );
    if (!res) return null;

    setSessions(res.data);
    return res.data;
  }, [run]);

  const fetchInstructorSessions = useCallback(async () => {
    const res = await run<ApiResponse<LiveSession[]>>(() =>
      LiveSessionAPI.getInstructorSessions(),
    );
    if (!res) return null;

    setSessions(res.data);
    return res.data;
  }, [run]);

  const fetchByCourse = useCallback(
    async (courseId: string) => {
      const res = await run<ApiResponse<LiveSession[]>>(() =>
        LiveSessionAPI.getByCourse(courseId),
      );
      if (!res) return null;
      return res.data;
    },
    [run],
  );

  const fetchByCohort = useCallback(
    async (cohortId: string) => {
      const res = await run<ApiResponse<LiveSession[]>>(() =>
        LiveSessionAPI.getByCohort(cohortId),
      );
      if (!res) return null;
      return res.data;
    },
    [run],
  );

  const fetchSession = useCallback(
    async (sessionId: string) => {
      const res = await run<ApiResponse<LiveSession>>(() =>
        LiveSessionAPI.getById(sessionId),
      );
      if (!res) return null;

      setSession(res.data);
      return res.data;
    },
    [run],
  );

  const createSession = useCallback(
    async (data: CreateLiveSessionDTO) => {
      const res = await run<ApiResponse<LiveSession>>(() =>
        LiveSessionAPI.createSession(data),
      );
      if (!res) return null;

      setSessions((prev) =>
        [...prev, res.data].sort(
          (a, b) =>
            new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
        ),
      );
      return res.data;
    },
    [run],
  );

  const updateSession = useCallback(
    async (sessionId: string, data: UpdateLiveSessionDTO) => {
      const res = await run<ApiResponse<LiveSession>>(() =>
        LiveSessionAPI.updateSession(sessionId, data),
      );
      if (!res) return null;

      setSessions((prev) =>
        prev.map((item) => (item.id === sessionId ? res.data : item)),
      );
      setSession((prev) => (prev?.id === sessionId ? res.data : prev));
      return res.data;
    },
    [run],
  );

  const deleteSession = useCallback(
    async (sessionId: string) => {
      const res = await run<ApiResponse<void>>(() =>
        LiveSessionAPI.deleteSession(sessionId),
      );
      if (!res) return false;

      setSessions((prev) => prev.filter((item) => item.id !== sessionId));
      return true;
    },
    [run],
  );

  return {
    sessions,
    session,
    loading,
    error,
    fetchUpcoming,
    fetchInstructorSessions,
    fetchByCourse,
    fetchByCohort,
    fetchSession,
    createSession,
    updateSession,
    deleteSession,
  };
}

export default useLiveSessions;
