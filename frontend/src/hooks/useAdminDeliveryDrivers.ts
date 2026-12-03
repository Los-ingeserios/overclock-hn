import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCrudResource, type CrudMessages } from "./useCrudResource";
import {
	deliveryDriverSchema,
	type DeliveryDriverFormInput,
	type DeliveryDriverPayload,
} from "../schemas/deliveryDriver.schema";
import { deliveryDriverService } from "../services/deliveryDriverService";
import type { DeliveryDriver } from "../types/deliveryDriver";
import type { DeliveryCompany } from "../types/deliveryCompany";
import { parseApiError } from "../lib/apiError";
import { formatClientName } from "../lib/format";

const DELIVERY_DRIVER_MESSAGES: CrudMessages = {
	loadError: "No se pudieron cargar los repartidores.",
	createSuccess: "Repartidor registrado correctamente.",
	createError: "No se pudo registrar el repartidor. Verifica que el DNI no esté duplicado.",
	updateSuccess: (id) => `Repartidor #${id} actualizado correctamente.`,
	updateError: "No se pudo actualizar la información del repartidor.",
	deleteConfirm: (id) => `¿Seguro que deseas eliminar al repartidor #${id}?`,
	deleteSuccess: (id) => `Repartidor #${id} eliminado correctamente.`,
	deleteError: "No se pudo eliminar el repartidor. Verifica que no tenga pedidos asignados.",
};

const DEFAULT_VALUES: DeliveryDriverFormInput = {
	id_empresa: "",
	dni: "",
	primer_nombre: "",
	segundo_nombre: "",
	primer_apellido: "",
	segundo_apellido: "",
	fecha_nacimiento: "",
	telefono: "",
	estado: true,
};

export function useAdminDeliveryDrivers() {
	const [companies, setCompanies] = useState<DeliveryCompany[]>([]);
	const [loadingCompanies, setLoadingCompanies] = useState(true);

	const companyNameMap = useMemo(() => {
		const map = new Map<number, string>();
		for (const c of companies) {
			map.set(c.id_empresa, c.nombre);
		}
		return map;
	}, [companies]);

	const getCompanyName = useCallback(
		(id?: number | null) => {
			if (!id) return "Independiente";
			return companyNameMap.get(id) ?? `Empresa #${id}`;
		},
		[companyNameMap],
	);

	const filterDriver = useCallback(
		(item: DeliveryDriver, q: string) => {
			const fullName = formatClientName(item).toLowerCase();
			const companyName = getCompanyName(item.id_empresa).toLowerCase();
			return fullName.includes(q) || item.dni.includes(q) || item.telefono.includes(q) || companyName.includes(q);
		},
		[getCompanyName],
	);

	const crud = useCrudResource<DeliveryDriver, DeliveryDriverPayload>({
		service: deliveryDriverService,
		filterItem: filterDriver,
		messages: DELIVERY_DRIVER_MESSAGES,
	});

	const { setError, setEditingId, clearMessages } = crud;

	useEffect(() => {
		let active = true;

		async function loadCompanies() {
			try {
				const list = await deliveryDriverService.getCompanyOptions();
				if (active && list) setCompanies(list);
			} catch (err) {
				if (active) setError(parseApiError(err, "No se pudieron cargar las empresas repartidoras."));
			} finally {
				if (active) setLoadingCompanies(false);
			}
		}

		void loadCompanies();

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
	} = useForm<DeliveryDriverFormInput, unknown, DeliveryDriverPayload>({
		resolver: zodResolver(deliveryDriverSchema),
		defaultValues: DEFAULT_VALUES,
	});

	const estadoActual = useWatch({ control, name: "estado" });

	const resetForm = useCallback(() => {
		setEditingId(null);
		reset(DEFAULT_VALUES);
	}, [setEditingId, reset]);

	const handleEdit = useCallback(
		(item: DeliveryDriver) => {
			clearMessages();
			setEditingId(item.id_repartidor);
			reset({
				id_empresa: item.id_empresa ? String(item.id_empresa) : "",
				dni: item.dni,
				primer_nombre: item.primer_nombre,
				segundo_nombre: item.segundo_nombre ?? "",
				primer_apellido: item.primer_apellido,
				segundo_apellido: item.segundo_apellido ?? "",
				fecha_nacimiento: item.fecha_nacimiento ?? "",
				telefono: item.telefono,
				estado: item.estado,
			});
		},
		[clearMessages, setEditingId, reset],
	);

	const onSubmit = handleSubmit(async (payload) => {
		const saved = await crud.saveItem(payload);
		if (saved) resetForm();
	});

	const handleDelete = (id: number) => crud.deleteItem(id, resetForm);

	return {
		register,
		fieldErrors,
		isSubmitting,
		estadoActual,
		onSubmit,
		filtered: crud.filtered,
		companies,
		loadingCompanies,
		getCompanyName,
		totalCount: crud.totalCount,
		search: crud.search,
		setSearch: crud.setSearch,
		editingId: crud.editingId,
		page: crud.page,
		setPage: crud.setPage,
		hasNext: crud.hasNext,
		hasPrevious: crud.hasPrevious,
		loading: crud.loading,
		deletingId: crud.deletingId,
		error: crud.error,
		successMsg: crud.successMsg,
		clearMessages,
		resetForm,
		handleEdit,
		handleDelete,
		recargar: crud.recargar,
	};
}
