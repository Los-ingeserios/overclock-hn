import { api } from "../lib/api";
import type { DashboardApiResponse, DashboardFilters } from "../types/dashboard";

export const dashboardService = {
	getGeneralData: async (params?: Partial<DashboardFilters>) => {
		const response = await api.get<DashboardApiResponse>("/dashboard/general/", { params });
		return response.data;
	},
};
