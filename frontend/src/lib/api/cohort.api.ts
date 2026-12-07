import { ApiResponse, http } from "../http";
import { CreateCohortDTO, UpdateCohortDTO } from "../schemas/cohort.schema";
import {
  Cohort,
  CohortMembership,
  CohortProduct,
} from "../types/cohort.types";

export const CohortAPI = {
  getDiscoverCohorts: () =>
    http<ApiResponse<CohortProduct[]>>("/cohorts/discover", { method: "GET" }),
  getMyCohorts: () =>
    http<ApiResponse<CohortMembership[]>>("/cohorts/me", { method: "GET" }),
  getInstructorCohorts: () =>
    http<ApiResponse<Cohort[]>>("/cohorts/instructor", { method: "GET" }),
  getCourseCohorts: (courseId: string) =>
    http<ApiResponse<Cohort[]>>(`/cohorts/course/${courseId}`, {
      method: "GET",
    }),
  getCohortById: (cohortId: string) =>
    http<ApiResponse<Cohort>>(`/cohorts/${cohortId}`, { method: "GET" }),
  getCohortPreview: (cohortId: string) =>
    http<ApiResponse<CohortProduct>>(`/cohorts/${cohortId}/preview`, {
      method: "GET",
    }),
  createCohort: (data: CreateCohortDTO) =>
    http<ApiResponse<Cohort>>("/cohorts", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  uploadCohortImage: (cohortId: string, formData: FormData) =>
    http<ApiResponse<Cohort>>(`/cohorts/${cohortId}/image`, {
      method: "POST",
      body: formData,
    }),
  updateCohort: (cohortId: string, data: UpdateCohortDTO) =>
    http<ApiResponse<Cohort>>(`/cohorts/${cohortId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteCohort: (cohortId: string) =>
    http<ApiResponse<void>>(`/cohorts/${cohortId}`, { method: "DELETE" }),
  joinCohort: (cohortId: string) =>
    http<ApiResponse<unknown>>(`/cohorts/${cohortId}/join`, {
      method: "POST",
    }),
  leaveCohort: (cohortId: string) =>
    http<ApiResponse<void>>(`/cohorts/${cohortId}/leave`, {
      method: "DELETE",
    }),
  removeMember: (cohortId: string, userId: string) =>
    http<ApiResponse<void>>(`/cohorts/${cohortId}/members/${userId}`, {
      method: "DELETE",
    }),
};
