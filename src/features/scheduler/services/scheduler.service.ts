import api from "@/api/axios";
import { PaginatedResult } from "@/api/types";

export interface ScheduleRequest {
  population_size: number;
  max_iterations: number;
  tournament_size: number;
  gwo_interval: number;
  gwo_iterations: number;
}

export interface ConflictDetails {
  guruBentrok: number;
  distribusiMapel: number;
  mapelSiang: number;
  durasiGuru: number;
  waktuMGMP: number;
  cekWaliKelas: number;
  konsistensiGuruMapel: number;
}

export interface ScheduleStatus {
  status: "idle" | "running" | "completed" | "failed" | "cancelled";
  progress: number;
  best_fitness: number | null;
  message: string;
  conflict_details: ConflictDetails | null;
  initial_fitness: number | null;
  initial_conflict_details: ConflictDetails | null;
}

export interface ScheduleResult {
  fitness: number;
  initial_fitness: number | null;
  fitness_improvement: number | null;
  fitness_improvement_percent: number | null;
  total_conflicts: number;
  initial_total_conflicts: number | null;
  conflict_details: ConflictDetails;
  initial_conflict_details: ConflictDetails | null;
  detail_per_kelas: any[];
}

export const ScheduleService = {
  generate: async (params: ScheduleRequest): Promise<void> => {
    const response = await api.post("/schedule/generate", params);
    return response.data;
  },

  getStatus: async (): Promise<any> => {
    const response = await api.get("/schedule/status");
    return response.data;
  },

  getLatest: async (): Promise<any> => {
    const response = await api.get("/schedule/latest");
    return response.data;
  },

  getSaved: async (
    page = 1,
    per_page = 10,
    start_date?: string,
    end_date?: string
  ): Promise<PaginatedResult<any>> => {
    const response = await api.get("/schedule/saved", {
      params: {
        page,
        per_page,
        start_date: start_date || undefined,
        end_date: end_date || undefined,
      },
    });
    return response as any;
  },

  getById: async (id: number): Promise<any> => {
    const response = await api.get(`/schedule/saved/${id}`);
    return response.data;
  },

  cancel: async (): Promise<any> => {
    const response = await api.post("/schedule/cancel");
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/schedule/saved/${id}`);
  },
};
