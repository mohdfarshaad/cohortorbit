"use client";

import { useCallback, useState } from "react";
import useRequest from "./useRequest";
import { CohortAPI } from "@/lib/api/cohort.api";
import type { ApiResponse } from "@/lib/http";
import type { CreateCohortDTO, UpdateCohortDTO } from "@/lib/schemas/cohort.schema";
import type {
  Cohort,
  CohortMembership,
  CohortProduct,
} from "@/lib/types/cohort.types";

function useCohorts() {
  const { run, loading, error } = useRequest();
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [discoverCohorts, setDiscoverCohorts] = useState<CohortProduct[]>([]);
  const [memberships, setMemberships] = useState<CohortMembership[]>([]);
  const [cohort, setCohort] = useState<Cohort | null>(null);

  const fetchDiscoverCohorts = useCallback(async () => {
    const res = await run<ApiResponse<CohortProduct[]>>(() =>
      CohortAPI.getDiscoverCohorts(),
    );
    if (!res) return null;

    setDiscoverCohorts(res.data);
    return res.data;
  }, [run]);

  const fetchMyCohorts = useCallback(async () => {
    const res = await run<ApiResponse<CohortMembership[]>>(() =>
      CohortAPI.getMyCohorts(),
    );
    if (!res) return null;

    setMemberships(res.data);
    return res.data;
  }, [run]);

  const fetchInstructorCohorts = useCallback(async () => {
    const res = await run<ApiResponse<Cohort[]>>(() =>
      CohortAPI.getInstructorCohorts(),
    );
    if (!res) return null;

    setCohorts(res.data);
    return res.data;
  }, [run]);

  const fetchCourseCohorts = useCallback(
    async (courseId: string) => {
      const res = await run<ApiResponse<Cohort[]>>(() =>
        CohortAPI.getCourseCohorts(courseId),
      );
      if (!res) return null;
      return res.data;
    },
    [run],
  );

  const fetchCohort = useCallback(
    async (cohortId: string) => {
      const res = await run<ApiResponse<Cohort>>(() =>
        CohortAPI.getCohortById(cohortId),
      );
      if (!res) return null;

      setCohort(res.data);
      return res.data;
    },
    [run],
  );

  const fetchCohortPreview = useCallback(
    async (cohortId: string) => {
      const res = await run<ApiResponse<CohortProduct>>(() =>
        CohortAPI.getCohortPreview(cohortId),
      );
      if (!res) return null;

      setCohort(res.data);
      return res.data;
    },
    [run],
  );

  const createCohort = useCallback(
    async (data: CreateCohortDTO) => {
      const res = await run<ApiResponse<Cohort>>(() =>
        CohortAPI.createCohort(data),
      );
      if (!res) return null;

      setCohorts((prev) =>
        [...prev, res.data].sort(
          (a, b) =>
            new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
        ),
      );
      return res.data;
    },
    [run],
  );

  const uploadCohortImage = useCallback(
    async (cohortId: string, formData: FormData) => {
      const res = await run<ApiResponse<Cohort>>(() =>
        CohortAPI.uploadCohortImage(cohortId, formData),
      );
      if (!res) return null;

      setCohorts((prev) =>
        prev.map((item) => (item.id === cohortId ? res.data : item)),
      );
      setCohort((prev) => (prev?.id === cohortId ? res.data : prev));
      return res.data;
    },
    [run],
  );

  const updateCohort = useCallback(
    async (cohortId: string, data: UpdateCohortDTO) => {
      const res = await run<ApiResponse<Cohort>>(() =>
        CohortAPI.updateCohort(cohortId, data),
      );
      if (!res) return null;

      setCohorts((prev) =>
        prev.map((item) => (item.id === cohortId ? res.data : item)),
      );
      setCohort((prev) => (prev?.id === cohortId ? res.data : prev));
      return res.data;
    },
    [run],
  );

  const deleteCohort = useCallback(
    async (cohortId: string) => {
      const res = await run<ApiResponse<void>>(() =>
        CohortAPI.deleteCohort(cohortId),
      );
      if (!res) return false;

      setCohorts((prev) => prev.filter((item) => item.id !== cohortId));
      return true;
    },
    [run],
  );

  const joinCohort = useCallback(
    async (cohortId: string) => {
      const res = await run<ApiResponse<unknown>>(() =>
        CohortAPI.joinCohort(cohortId),
      );
      if (!res) return false;

      await fetchMyCohorts();
      return true;
    },
    [run, fetchMyCohorts],
  );

  const leaveCohort = useCallback(
    async (cohortId: string) => {
      const res = await run<ApiResponse<void>>(() =>
        CohortAPI.leaveCohort(cohortId),
      );
      if (!res) return false;

      setMemberships((prev) =>
        prev.filter((membership) => membership.cohortId !== cohortId),
      );
      return true;
    },
    [run],
  );

  const removeMember = useCallback(
    async (cohortId: string, userId: string) => {
      const res = await run<ApiResponse<void>>(() =>
        CohortAPI.removeMember(cohortId, userId),
      );
      if (!res) return false;

      setCohort((prev) =>
        prev
          ? {
              ...prev,
              members: prev.members?.filter(
                (member) => member.userId !== userId,
              ),
            }
          : prev,
      );
      return true;
    },
    [run],
  );

  return {
    cohorts,
    discoverCohorts,
    memberships,
    cohort,
    loading,
    error,
    fetchDiscoverCohorts,
    fetchMyCohorts,
    fetchInstructorCohorts,
    fetchCourseCohorts,
    fetchCohort,
    fetchCohortPreview,
    createCohort,
    uploadCohortImage,
    updateCohort,
    deleteCohort,
    joinCohort,
    leaveCohort,
    removeMember,
  };
}

export default useCohorts;
