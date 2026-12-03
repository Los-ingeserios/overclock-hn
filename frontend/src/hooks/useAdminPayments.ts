import { useCallback, useEffect, useMemo, useState } from "react";
import { useCrudResource, type CrudMessages } from "./useCrudResource";
import { paymentService } from "../services/paymentService";
import type { Payment, PaymentMethodOptionRef, EstadoPago } from "../types/payment";

const PAYMENT_MESSAGES: CrudMessages = {
	loadError: "No se pudieron cargar los registros de pagos.",
	createSuccess: "Pago registrado correctamente.",
	createError: "No se pueden registrar pagos manualmente desde este panel.",
	updateSuccess: (id) => `Pago #${id} actualizado correctamente.`,
	updateError: "No se puede modificar la información de un pago registrado.",
	deleteConfirm: (id) => `¿Seguro que deseas eliminar el registro de pago #${id}?`,
	deleteSuccess: (id) => `Pago #${id} eliminado correctamente.`,
	deleteError: "No se pueden eliminar pagos directamente desde este módulo.",
};

export const ESTADOS_PAGO: EstadoPago[] = ["Completado", "Pendiente", "Cancelado"];

export function useAdminPayments() {
	const [metodosPago, setMetodosPago] = useState<PaymentMethodOptionRef[]>([]);
	const [loadingMetodos, setLoadingMetodos] = useState(true);

	const [estadoFilter, setEstadoFilter] = useState<string>("TODOS");
	const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

	useEffect(() => {
		let isMounted = true;

		async function loadMetodos() {
			try {
				const data = await paymentService.getMetodosPagoOptions();
				if (isMounted) setMetodosPago(data);
			} catch {
				if (isMounted) setMetodosPago([]);
			} finally {
				if (isMounted) setLoadingMetodos(false);
			}
		}

		void loadMetodos();

		return () => {
			isMounted = false;
		};
	}, []);

	const metodoPagoMap = useMemo(() => {
		const map = new Map<number, PaymentMethodOptionRef>();
		for (const m of metodosPago) {
			map.set(m.id_metodo_pago, m);
		}
		return map;
	}, [metodosPago]);

	const getMetodoPagoLabel = useCallback(
		(idMetodo: number) => {
			const m = metodoPagoMap.get(idMetodo);
			if (!m) return `Método #${idMetodo}`;
			return m.nombre || `Método #${idMetodo}`;
		},
		[metodoPagoMap],
	);

	const filterItem = useCallback(
		(item: Payment, query: string) => {
			const q = query.toLowerCase();
			const codigo = (item.codigo_pago || "").toLowerCase();
			const facturaStr = `factura #${item.id_factura} ${item.id_factura}`.toLowerCase();
			const metodo = getMetodoPagoLabel(item.id_metodo_pago).toLowerCase();
			const estado = (item.estado || "").toLowerCase();
			const monto = (item.monto_pagado || "").toString();

			return (
				codigo.includes(q) ||
				facturaStr.includes(q) ||
				metodo.includes(q) ||
				estado.includes(q) ||
				monto.includes(q)
			);
		},
		[getMetodoPagoLabel],
	);

	const crud = useCrudResource<Payment, never>({
		service: paymentService,
		filterItem,
		messages: PAYMENT_MESSAGES,
	});

	const filtered = useMemo(() => {
		if (estadoFilter === "TODOS") return crud.filtered;
		return crud.filtered.filter((item) => item.estado === estadoFilter);
	}, [crud.filtered, estadoFilter]);

	const stats = useMemo(() => {
		let totalMontoCompletado = 0;
		let completados = 0;
		let pendientes = 0;
		let cancelados = 0;

		for (const item of crud.items) {
			const monto = Number(item.monto_pagado) || 0;
			if (item.estado === "Completado") {
				totalMontoCompletado += monto;
				completados++;
			} else if (item.estado === "Pendiente") {
				pendientes++;
			} else if (item.estado === "Cancelado") {
				cancelados++;
			}
		}

		return {
			totalMontoCompletado,
			totalRegistros: crud.totalCount,
			completados,
			pendientes,
			cancelados,
		};
	}, [crud.items, crud.totalCount]);

	return {
		items: crud.items,
		filtered,
		totalCount: crud.totalCount,
		search: crud.search,
		setSearch: crud.setSearch,
		page: crud.page,
		setPage: crud.setPage,
		hasNext: crud.hasNext,
		hasPrevious: crud.hasPrevious,
		loading: crud.loading,
		error: crud.error,
		successMsg: crud.successMsg,
		clearMessages: crud.clearMessages,
		recargar: crud.recargar,
		estadoFilter,
		setEstadoFilter,
		ESTADOS_PAGO,
		selectedPayment,
		setSelectedPayment,
		stats,
		metodoPagoMap,
		getMetodoPagoLabel,
		loadingMetodos,
	};
}
