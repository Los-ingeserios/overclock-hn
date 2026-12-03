import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { branchService } from "../services/branchService";
import type { Branch, BranchPayload } from "../types/branch";
import type { Address } from "../types/address";
import { useCrudResource, type CrudMessages } from "./useCrudResource";
import { branchSchema, type BranchFormInput } from "../schemas/branch.schema";
import { parseApiError } from "../lib/apiError";

const BRANCH_MESSAGES: CrudMessages = {
	loadError: "No se pudieron cargar las sucursales.",
	createSuccess: "Sucursal creada correctamente.",
	createError: "No se pudo crear la sucursal.",
	updateSuccess: (id) => `Sucursal #${id} actualizada correctamente.`,
	updateError: "No se pudo actualizar la sucursal.",
	deleteConfirm: (id) => `¿Seguro que deseas eliminar la sucursal #${id}?`,
	deleteSuccess: (id) => `Sucursal #${id} eliminada correctamente.`,
	deleteError: "No se pudo eliminar la sucursal. Verifica si tiene facturas o inventario asociado.",
};

export function useAdminBranches() {
	const [addresses, setAddresses] = useState<Address[]>([]);
	const [loadingAddresses, setLoadingAddresses] = useState(true);

	const addressLabelMap = useMemo(() => {
		const map = new Map<number, string>();
		for (const a of addresses) {
			const label = `Dirección #${a.id_direccion} - Calle: ${a.calle || "Sin calle"}`;
			map.set(a.id_direccion, label);
		}
		return map;
	}, [addresses]);

	const getAddressLabel = useCallback(
		(id: number) => addressLabelMap.get(id) ?? `Dirección #${id}`,
		[addressLabelMap],
	);

	const filterBranch = useCallback(
		(item: Branch, q: string) =>
			item.rtn.toLowerCase().includes(q) ||
			item.correo.toLowerCase().includes(q) ||
			item.telefono.toLowerCase().includes(q) ||
			getAddressLabel(item.id_direccion).toLowerCase().includes(q),
		[getAddressLabel],
	);

	const crud = useCrudResource<Branch, BranchPayload>({
		service: branchService,
		filterItem: filterBranch,
		messages: BRANCH_MESSAGES,
	});

	const { setError, setEditingId, clearMessages } = crud;

	useEffect(() => {
		let active = true;

		async function loadAddresses() {
			try {
				const list = await branchService.getAllAddresses();
				if (active && list) setAddresses(list);
			} catch (err) {
				if (active) setError(parseApiError(err, "No se pudieron cargar las direcciones."));
			} finally {
				if (active) setLoadingAddresses(false);
			}
		}

		void loadAddresses();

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
	} = useForm<BranchFormInput, unknown, BranchPayload>({
		resolver: zodResolver(branchSchema),
		defaultValues: {
			id_direccion: "",
			rtn: "",
			correo: "",
			hora_apertura: "08:00",
			hora_cierre: "17:00",
			telefono: "",
			fecha_inauguracion: "",
			estado: true,
		},
	});

	const estadoActual = useWatch({ control, name: "estado" });

	const resetForm = useCallback(() => {
		setEditingId(null);
		reset({
			id_direccion: "",
			rtn: "",
			correo: "",
			hora_apertura: "08:00",
			hora_cierre: "17:00",
			telefono: "",
			fecha_inauguracion: "",
			estado: true,
		});
	}, [setEditingId, reset]);

	const handleEdit = useCallback(
		(item: Branch) => {
			clearMessages();
			setEditingId(item.id_sucursal);
			reset({
				id_direccion: String(item.id_direccion),
				rtn: item.rtn,
				correo: item.correo,
				hora_apertura: item.hora_apertura.slice(0, 5),
				hora_cierre: item.hora_cierre.slice(0, 5),
				telefono: item.telefono,
				fecha_inauguracion: item.fecha_inauguracion,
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
		onSubmit,
		addresses,
		loadingAddresses,
		getAddressLabel,
		estadoActual,
		filtered: crud.filtered,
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
