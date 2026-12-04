import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { dashboardService } from "../services/dashboardService";
import type { DashboardData, DashboardFilters } from "../types/dashboard";
import { parseApiError } from "../lib/apiError";

export const MONTH_OPTIONS = [
	{ value: 1, label: "Enero" },
	{ value: 2, label: "Febrero" },
	{ value: 3, label: "Marzo" },
	{ value: 4, label: "Abril" },
	{ value: 5, label: "Mayo" },
	{ value: 6, label: "Junio" },
	{ value: 7, label: "Julio" },
	{ value: 8, label: "Agosto" },
	{ value: 9, label: "Septiembre" },
	{ value: 10, label: "Octubre" },
	{ value: 11, label: "Noviembre" },
	{ value: 12, label: "Diciembre" },
] as const;

function getTodayFilters(): DashboardFilters {
	const now = new Date();
	return {
		anio: now.getFullYear(),
		mes: now.getMonth() + 1,
		dia: now.getDate(),
	};
}

function getDaysInMonth(anio: number, mes: number): number {
	return new Date(anio, mes, 0).getDate();
}

export function useAdminDashboard() {
	const [filters, setFilters] = useState<DashboardFilters>(getTodayFilters);
	const [data, setData] = useState<DashboardData | null>(null);
	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [reloadTick, setReloadTick] = useState(0);

	const requestIdRef = useRef(0);
	const hasLoadedRef = useRef(false);

	const ejecutarCarga = useCallback(async (currentFilters: DashboardFilters) => {
		const reqId = ++requestIdRef.current;

		try {
			const res = await dashboardService.getGeneralData(currentFilters);
			if (reqId !== requestIdRef.current) return;

			if (res.status === "success" && res.data) {
				setData(res.data);
				setError(null);
				hasLoadedRef.current = true;
			} else {
				setError("Respuesta del servidor inválida al cargar el dashboard.");
			}
		} catch (err) {
			if (reqId !== requestIdRef.current) return;
			setError(parseApiError(err, "No se pudieron cargar los datos gerenciales del dashboard."));
		} finally {
			if (reqId === requestIdRef.current) {
				setLoading(false);
				setRefreshing(false);
			}
		}
	}, []);

	useEffect(() => {
		let active = true;

		Promise.resolve().then(() => {
			if (!active) return;
			if (hasLoadedRef.current) {
				setRefreshing(true);
			} else {
				setLoading(true);
			}
			setError(null);
			void ejecutarCarga(filters);
		});

		return () => {
			active = false;
		};
	}, [ejecutarCarga, filters, reloadTick]);

	const setAnio = useCallback((anio: number) => {
		setFilters((prev) => {
			const maxDia = getDaysInMonth(anio, prev.mes);
			return { anio, mes: prev.mes, dia: Math.min(prev.dia, maxDia) };
		});
	}, []);

	const setMes = useCallback((mes: number) => {
		setFilters((prev) => {
			const maxDia = getDaysInMonth(prev.anio, mes);
			return { anio: prev.anio, mes, dia: Math.min(prev.dia, maxDia) };
		});
	}, []);

	const setDia = useCallback((dia: number) => {
		setFilters((prev) => {
			const maxDia = getDaysInMonth(prev.anio, prev.mes);
			return { ...prev, dia: Math.min(Math.max(1, dia), maxDia) };
		});
	}, []);

	const resetToToday = useCallback(() => {
		setFilters(getTodayFilters());
	}, []);

	const recargar = useCallback(() => {
		setReloadTick((t) => t + 1);
	}, []);

	const yearOptions = useMemo(() => {
		const currentYear = new Date().getFullYear();
		return Array.from({ length: 5 }, (_, idx) => currentYear - idx);
	}, []);

	const maxDaysInMonth = useMemo(() => getDaysInMonth(filters.anio, filters.mes), [filters.anio, filters.mes]);

	const dayOptions = useMemo(() => Array.from({ length: maxDaysInMonth }, (_, idx) => idx + 1), [maxDaysInMonth]);

	const isToday = useMemo(() => {
		const today = getTodayFilters();
		return filters.anio === today.anio && filters.mes === today.mes && filters.dia === today.dia;
	}, [filters]);

	const selectedMonthName = MONTH_OPTIONS.find((m) => m.value === filters.mes)?.label ?? `Mes ${filters.mes}`;

	return {
		data,
		loading,
		refreshing,
		error,
		filters,
		yearOptions,
		dayOptions,
		isToday,
		selectedMonthName,
		setAnio,
		setMes,
		setDia,
		resetToToday,
		recargar,
	};
}
