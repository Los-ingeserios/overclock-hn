import { useCallback, useEffect, useState } from "react";
import { dashboardService } from "../services/dashboardService";
import type { DashboardData } from "../types/dashboard";
import { parseApiError } from "../lib/apiError";

export function useAdminDashboard() {
	const [data, setData] = useState<DashboardData | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const cargarDashboard = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const res = await dashboardService.getGeneralData();
			if (res.status === "success" && res.data) {
				setData(res.data);
			} else {
				setError("Respuesta del servidor inválida al cargar el dashboard.");
			}
		} catch (err) {
			setError(parseApiError(err, "No se pudieron cargar los datos gerenciales del dashboard."));
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		cargarDashboard();
	}, [cargarDashboard]);

	return {
		data,
		loading,
		error,
		recargar: cargarDashboard,
	};
}