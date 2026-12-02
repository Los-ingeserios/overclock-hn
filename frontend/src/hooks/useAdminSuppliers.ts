import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { supplierService } from "../services/supplierService";
import type { Supplier, SupplierPayload } from "../types/supplier";
import type { Address } from "../types/address";
import { useCrudResource, type CrudMessages } from "./useCrudResource";
import { supplierSchema, type SupplierFormInput } from "../schemas/supplier.schema";
import { parseApiError } from "../lib/apiError";

const SUPPLIER_MESSAGES: CrudMessages = {
	loadError: "No se pudieron cargar los proveedores.",
	createSuccess: "Proveedor registrado correctamente.",
	createError: "No se pudo crear el proveedor.",
	updateSuccess: (id) => `Proveedor #${id} actualizado correctamente.`,
	updateError: "No se pudo actualizar el proveedor.",
	deleteConfirm: (id) => `¿Seguro que deseas eliminar el proveedor #${id}?`,
	deleteSuccess: (id) => `Proveedor #${id} eliminado correctamente.`,
	deleteError: "No se pudo eliminar el proveedor. Verifica si tiene órdenes de compra asociadas.",
};

export function useAdminSuppliers() {
	const [addresses, setAddresses] = useState<Address[]>([]);
	const [loadingAddresses, setLoadingAddresses] = useState(false);

	const addressLabelMap = useMemo(() => {
		const map = new Map<number, string>();
		for (const a of addresses) {
			const label = `Dirección #${a.id_direccion} - Calle: ${a.calle || "Sin calle"}`;
			map.set(a.id_direccion, label);
		}
		return map;
	}, [addresses]);

	const getAddressLabel = useCallback(
		(id: number | null | undefined) => (id ? addressLabelMap.get(id) ?? `Dirección #${id}` : "Sin dirección asignada"),
		[addressLabelMap],
	);

	const filterSupplier = useCallback(
		(item: Supplier, q: string) =>
			item.nombre.toLowerCase().includes(q) ||
			item.rtn.toLowerCase().includes(q) ||
			item.correo.toLowerCase().includes(q) ||
			item.telefono.toLowerCase().includes(q) ||
			(item.id_direccion ? getAddressLabel(item.id_direccion).toLowerCase().includes(q) : false),
		[getAddressLabel],
	);

	const crud = useCrudResource<Supplier, SupplierPayload>({
		service: supplierService,
		filterItem: filterSupplier,
		messages: SUPPLIER_MESSAGES,
	});

	const { setError } = crud;

	useEffect(() => {
		let active = true;
		setLoadingAddresses(true);
		supplierService
			.getAllAddresses()
			.then((list) => {
				if (active && list) setAddresses(list);
			})
			.catch((err) => {
				if (active) setError(parseApiError(err, "No se pudieron cargar las direcciones de catálogo."));
			})
			.finally(() => {
				if (active) setLoadingAddresses(false);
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
	} = useForm<SupplierFormInput, unknown, SupplierPayload>({
		resolver: zodResolver(supplierSchema),
		defaultValues: {
			id_direccion: "",
			rtn: "",
			nombre: "",
			telefono: "",
			correo: "",
			estado: true,
		},
	});

	const estadoActual = useWatch({ control, name: "estado" });

	const resetForm = useCallback(() => {
		crud.setEditingId(null);
		reset({
			id_direccion: "",
			rtn: "",
			nombre: "",
			telefono: "",
			correo: "",
			estado: true,
		});
	}, [crud, reset]);

	const handleEdit = (item: Supplier) => {
		crud.clearMessages();
		crud.setEditingId(item.id_proveedor);
		reset({
			id_direccion: item.id_direccion ? String(item.id_direccion) : "",
			rtn: item.rtn,
			nombre: item.nombre,
			telefono: item.telefono,
			correo: item.correo,
			estado: item.estado,
		});
	};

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
		clearMessages: crud.clearMessages,
		resetForm,
		handleEdit,
		handleDelete,
		recargar: crud.recargar,
		addresses,
		loadingAddresses,
		getAddressLabel,
	};
}