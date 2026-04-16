import api from "@/api/axios";

export interface ScheduleRequest {
  population_size: number;
  max_iterations: number;
  tournament_size: number;
  gwo_interval: number;
  gwo_iterations: number;
}

export interface ScheduleStatus {
  status: "idle" | "running" | "completed" | "failed" | "cancelled";
  progress: number;
  best_fitness: number | null;
  message: string;
}

export interface ScheduleResult {
  fitness: number;
  total_conflicts: number;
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

  getSaved: async (): Promise<any[]> => {
    const response = await api.get("/schedule/saved");
    return response.data || [];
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
