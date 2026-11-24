import { ApiResponse, http } from "../http";
import {
  CreateLiveSessionDTO,
  UpdateLiveSessionDTO,
} from "../schemas/liveSession.schema";
import { LiveSession } from "../types/liveSession.types";

export const LiveSessionAPI = {
  getUpcoming: () =>
    http<ApiResponse<LiveSession[]>>("/live-sessions/upcoming", {
      method: "GET",
    }),
  getInstructorSessions: () =>
    http<ApiResponse<LiveSession[]>>("/live-sessions/instructor", {
      method: "GET",
    }),
  getByCourse: (courseId: string) =>
    http<ApiResponse<LiveSession[]>>(`/live-sessions/course/${courseId}`, {
      method: "GET",
    }),
  getByCohort: (cohortId: string) =>
    http<ApiResponse<LiveSession[]>>(`/live-sessions/cohort/${cohortId}`, {
      method: "GET",
    }),
  getById: (sessionId: string) =>
    http<ApiResponse<LiveSession>>(`/live-sessions/${sessionId}`, {
      method: "GET",
    }),
  createSession: (data: CreateLiveSessionDTO) =>
    http<ApiResponse<LiveSession>>("/live-sessions", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateSession: (sessionId: string, data: UpdateLiveSessionDTO) =>
    http<ApiResponse<LiveSession>>(`/live-sessions/${sessionId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteSession: (sessionId: string) =>
    http<ApiResponse<void>>(`/live-sessions/${sessionId}`, {
      method: "DELETE",
    }),
};
