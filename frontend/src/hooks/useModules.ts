"use client";

import { useCallback, useState } from "react";
import useRequest from "./useRequest";
import { ModuleAPI } from "@/lib/api/module.api";
import type { ApiResponse } from "@/lib/http";
import { CreateModuleDTO, UpdateModuleDTO } from "@/lib/schemas/module.schema";
import { Module } from "@/lib/types/module.types";

function useModules() {
  const { run, loading, error } = useRequest();
  const [modules, setModules] = useState<Module[]>([]);

  const fetchModules = useCallback(
    async (courseId: string) => {
      const res = await run<ApiResponse<Module[]>>(() =>
        ModuleAPI.getModulesByCourse(courseId),
      );
      if (!res) return null;

      setModules(res.data);
      return res.data;
    },
    [run],
  );

  const createModule = useCallback(
    async (data: CreateModuleDTO) => {
      const res = await run<ApiResponse<Module>>(() =>
        ModuleAPI.createModule(data),
      );
      if (!res) return null;

      setModules((prev) =>
        [...prev, res.data].sort((a, b) => a.order - b.order),
      );
      return res.data;
    },
    [run],
  );

  const updateModule = useCallback(
    async (moduleId: string, data: UpdateModuleDTO) => {
      const res = await run<ApiResponse<Module>>(() =>
        ModuleAPI.updateModule(moduleId, data),
      );
      if (!res) return null;

      setModules((prev) =>
        prev
          .map((module) => (module.id === moduleId ? res.data : module))
          .sort((a, b) => a.order - b.order),
      );
      return res.data;
    },
    [run],
  );

  const deleteModule = useCallback(
    async (moduleId: string) => {
      const res = await run<ApiResponse<void>>(() =>
        ModuleAPI.deleteModule(moduleId),
      );
      if (!res) return false;

      setModules((prev) => prev.filter((module) => module.id !== moduleId));
      return true;
    },
    [run],
  );

  return {
    modules,
    loading,
    error,
    fetchModules,
    createModule,
    updateModule,
    deleteModule,
  };
}

export default useModules;
