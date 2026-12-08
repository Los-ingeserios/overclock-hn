import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCrudResource, type CrudMessages } from "./useCrudResource";
import {
	shipmentSchema,
	type ShipmentFormInput,
	type ShipmentPayload,
	type EstadoEnvio,
} from "../schemas/shipment.schema";
import { shipmentService } from "../services/shipmentService";
import type { Shipment, OrderOption, DriverOption, AddressOption } from "../types/shipment";
import { parseApiError } from "../lib/apiError";

const passthroughFilter = () => true;

const SHIPMENT_MESSAGES: CrudMessages = {
	loadError: "No se pudieron cargar los envíos.",
	createSuccess: "Guía de envío registrada correctamente.",
	createError: "No se pudo registrar la guía de envío. Verifica que el número de guía no esté duplicado.",
	updateSuccess: (id) => `Guía de envío #${id} actualizada correctamente.`,
	updateError: "No se pudo actualizar la información de la guía de envío.",
	deleteConfirm: (id) => `¿Seguro que deseas eliminar la guía de envío #${id}?`,
	deleteSuccess: (id) => `Guía de envío #${id} eliminada correctamente.`,
	deleteError: "No se pudo eliminar el envío. Verifica las restricciones de la base de datos.",
};

const DEFAULT_VALUES: ShipmentFormInput = {
	id_pedido: "",
	id_repartidor: "",
	id_direccion: "",
	numero_guia: "",
	observaciones: "",
	estado: "En preparacion",
};

export function useAdminShipments() {
	const [orders, setOrders] = useState<OrderOption[]>([]);
	const [drivers, setDrivers] = useState<DriverOption[]>([]);
	const [addresses, setAddresses] = useState<AddressOption[]>([]);
	const [loadingOptions, setLoadingOptions] = useState(true);

	const [estadoFilter, setEstadoFilter] = useState<string>("TODOS");

	const driverMap = useMemo(() => {
		const map = new Map<number, string>();
		for (const d of drivers) {
			const nombre =
				d.nombre_completo ||
				`${d.primer_nombre ?? ""} ${d.primer_apellido ?? ""}`.trim() ||
				`Repartidor #${d.id_repartidor}`;
			const empresa = d.empresa_nombre ? ` (${d.empresa_nombre})` : "";
			map.set(d.id_repartidor, `${nombre}${empresa}`);
		}
		return map;
	}, [drivers]);

	const orderMap = useMemo(() => {
		const map = new Map<number, string>();
		for (const o of orders) {
			const cliente = o.cliente_nombre ? ` - ${o.cliente_nombre}` : "";
			map.set(o.id_pedido, `Pedido #${o.id_pedido}${cliente}`);
		}
		return map;
	}, [orders]);

	const addressMap = useMemo(() => {
		const map = new Map<number, string>();
		for (const a of addresses) {
			const dir = a.direccion_completa || a.calle || `Dirección #${a.id_direccion}`;
			map.set(a.id_direccion, dir);
		}
		return map;
	}, [addresses]);

	const getDriverName = useCallback((id: number) => driverMap.get(id) ?? `Repartidor #${id}`, [driverMap]);

	const getOrderLabel = useCallback((id: number) => orderMap.get(id) ?? `Pedido #${id}`, [orderMap]);

	const getAddressLabel = useCallback((id: number) => addressMap.get(id) ?? `Dirección #${id}`, [addressMap]);

	const crud = useCrudResource<Shipment, ShipmentPayload>({
		service: shipmentService,
		filterItem: passthroughFilter,
		messages: SHIPMENT_MESSAGES,
	});

	const { setError, setEditingId, clearMessages } = crud;

	useEffect(() => {
		let active = true;

		Promise.all([
			shipmentService.getOrdersOptions(),
			shipmentService.getDriversOptions(),
			shipmentService.getAddressesOptions(),
		])
			.then(([ordersList, driversList, addressesList]) => {
				if (!active) return;
				if (ordersList) setOrders(ordersList);
				if (driversList) setDrivers(driversList);
				if (addressesList) setAddresses(addressesList);
			})
			.catch((err) => {
				if (active) {
					setError(
						parseApiError(
							err,
							"No se pudieron cargar los datos auxiliares (pedidos, repartidores o direcciones).",
						),
					);
				}
			})
			.finally(() => {
				if (active) setLoadingOptions(false);
			});

		return () => {
			active = false;
		};
	}, [setError]);

	const {
		register,
		control,
		handleSubmit,
		reset,
		formState: { errors: fieldErrors, isSubmitting },
	} = useForm<ShipmentFormInput, unknown, ShipmentPayload>({
		resolver: zodResolver(shipmentSchema),
		defaultValues: DEFAULT_VALUES,
	});

	const estadoForm = useWatch({ control, name: "estado" });

	const editingShipment = useMemo(
		() => (crud.editingId !== null ? (crud.items.find((s) => s.id_envio === crud.editingId) ?? null) : null),
		[crud.editingId, crud.items],
	);

	const resetForm = useCallback(() => {
		setEditingId(null);
		reset(DEFAULT_VALUES);
	}, [setEditingId, reset]);

	const handleEdit = useCallback(
		(item: Shipment) => {
			clearMessages();
			setEditingId(item.id_envio);
			reset({
				id_pedido: String(item.id_pedido),
				id_repartidor: String(item.id_repartidor),
				id_direccion: String(item.id_direccion),
				numero_guia: item.numero_guia,
				observaciones: item.observaciones ?? "",
				estado: item.estado as EstadoEnvio,
			});
			window.scrollTo({ top: 0, behavior: "smooth" });
		},
		[clearMessages, setEditingId, reset],
	);

	const onSubmit = handleSubmit(async (payload) => {
		const saved = await crud.saveItem(payload);
		if (saved) resetForm();
	});

	const filtered = useMemo(() => {
		let list = crud.items;

		if (estadoFilter !== "TODOS") {
			list = list.filter((item) => item.estado === estadoFilter);
		}

		const q = crud.search.trim().toLowerCase();
		if (q) {
			list = list.filter((item) => {
				const guia = item.numero_guia.toLowerCase();
				const pedidoId = String(item.id_pedido);
				const obs = (item.observaciones ?? "").toLowerCase();
				const repartidor = getDriverName(item.id_repartidor).toLowerCase();
				const direccion = getAddressLabel(item.id_direccion).toLowerCase();
				const pedidoLabel = getOrderLabel(item.id_pedido).toLowerCase();

				return (
					guia.includes(q) ||
					pedidoId.includes(q) ||
					obs.includes(q) ||
					repartidor.includes(q) ||
					direccion.includes(q) ||
					pedidoLabel.includes(q)
				);
			});
		}

		return list;
	}, [crud.items, crud.search, estadoFilter, getDriverName, getAddressLabel, getOrderLabel]);

	const stats = useMemo(() => {
		const all = crud.items;
		return {
			total: crud.totalCount,
			enPreparacion: all.filter((s) => s.estado === "En preparacion").length,
			enCamino: all.filter((s) => s.estado === "En camino").length,
			entregados: all.filter((s) => s.estado === "Entregado").length,
			cancelados: all.filter((s) => s.estado === "Cancelado").length,
		};
	}, [crud.items, crud.totalCount]);

	return {
		register,
		control,
		fieldErrors,
		isSubmitting,
		estadoForm,
		editingShipment,
		onSubmit,

		filtered,
		orders,
		drivers,
		addresses,
		loadingOptions,
		getDriverName,
		getOrderLabel,
		getAddressLabel,

		estadoFilter,
		setEstadoFilter,

		stats,

		totalCount: crud.totalCount,
		search: crud.search,
		setSearch: crud.setSearch,
		editingId: crud.editingId,
		page: crud.page,
		setPage: crud.setPage,
		hasNext: crud.hasNext,
		hasPrevious: crud.hasPrevious,
		loading: crud.loading,
		error: crud.error,
		successMsg: crud.successMsg,

		clearMessages,
		resetForm,
		handleEdit,
		recargar: crud.recargar,
	};
}
