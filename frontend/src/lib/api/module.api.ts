import { ApiResponse, http } from "../http";
import { CreateModuleDTO, UpdateModuleDTO } from "../schemas/module.schema";
import { Module } from "../types/module.types";

export const ModuleAPI = {
  getModulesByCourse: (courseId: string) =>
    http<ApiResponse<Module[]>>(`/modules/course/${courseId}`, {
      method: "GET",
    }),
  createModule: (data: CreateModuleDTO) =>
    http<ApiResponse<Module>>("/modules", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateModule: (moduleId: string, data: UpdateModuleDTO) =>
    http<ApiResponse<Module>>(`/modules/${moduleId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteModule: (moduleId: string) =>
    http<ApiResponse<void>>(`/modules/${moduleId}`, { method: "DELETE" }),
};
