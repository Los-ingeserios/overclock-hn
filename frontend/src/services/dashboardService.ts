import { api } from "../lib/api";
import type { DashboardApiResponse } from "../types/dashboard";

export const dashboardService = {
	getGeneralData: async (params?: { anio?: number; mes?: number; dia?: number }) => {
		const response = await api.get<DashboardApiResponse>("/dashboard/general/", { params });
		return response.data;
	},
};