import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { warrantyService } from "../services/warrantyService";
import type { Warranty, WarrantyPayload } from "../types/warranty";
import type { Client } from "../types/client";
import type { AdminProduct } from "../types/products";
import { useCrudResource, type CrudMessages } from "./useCrudResource";
import { warrantySchema, type WarrantyFormInput } from "../schemas/warranty.schema";
import { parseApiError } from "../lib/apiError";

const WARRANTY_MESSAGES: CrudMessages = {
	loadError: "No se pudieron cargar las garantías.",
	createSuccess: "Póliza de garantía registrada correctamente.",
	createError: "No se pudo crear la garantía.",
	updateSuccess: (id) => `Garantía #${id} actualizada correctamente.`,
	updateError: "No se pudo actualizar la garantía.",
	deleteConfirm: () => "",
	deleteSuccess: () => "",
	deleteError: "",
};

export function useAdminWarranties() {
	const [clients, setClients] = useState<Client[]>([]);
	const [products, setProducts] = useState<AdminProduct[]>([]);
	const [loadingLookups, setLoadingLookups] = useState(true);

	const clientMap = useMemo(() => {
		const map = new Map<number, Client>();
		for (const c of clients) map.set(c.id_cliente, c);
		return map;
	}, [clients]);

	const productMap = useMemo(() => {
		const map = new Map<number, AdminProduct>();
		for (const p of products) map.set(p.id_producto, p);
		return map;
	}, [products]);

	const getClientLabel = useCallback(
		(id: number) => {
			const c = clientMap.get(id);
			return c ? `${c.primer_nombre} ${c.primer_apellido} (DNI: ${c.dni})` : `Cliente #${id}`;
		},
		[clientMap],
	);

	const getProductLabel = useCallback(
		(id: number) => {
			const p = productMap.get(id);
			return p ? `${p.modelo} (SKU: ${p.codigo_sku})` : `Producto #${id}`;
		},
		[productMap],
	);

	const filterWarranty = useCallback(
		(item: Warranty, q: string) =>
			String(item.id_garantia).includes(q) ||
			getClientLabel(item.id_cliente).toLowerCase().includes(q) ||
			getProductLabel(item.id_producto).toLowerCase().includes(q) ||
			item.fecha_vencimiento.includes(q),
		[getClientLabel, getProductLabel],
	);

	const crud = useCrudResource<Warranty, WarrantyPayload>({
		service: warrantyService,
		filterItem: filterWarranty,
		messages: WARRANTY_MESSAGES,
	});

	const { setError, setEditingId, clearMessages } = crud;

	useEffect(() => {
		let active = true;

		async function loadLookups() {
			try {
				const [clientList, productList] = await Promise.all([
					warrantyService.getAllClients(),
					warrantyService.getAllProducts(),
				]);
				if (!active) return;
				if (clientList) setClients(clientList);
				if (productList) setProducts(productList);
			} catch (err) {
				if (active)
					setError(parseApiError(err, "No se pudieron cargar los catálogos de clientes o productos."));
			} finally {
				if (active) setLoadingLookups(false);
			}
		}

		void loadLookups();

		return () => {
			active = false;
		};
	}, [setError]);

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors: fieldErrors, isSubmitting },
	} = useForm<WarrantyFormInput, unknown, WarrantyPayload>({
		resolver: zodResolver(warrantySchema),
		defaultValues: {
			id_cliente: "",
			id_producto: "",
			fecha_vencimiento: "",
			estado: true,
		},
	});

	const resetForm = useCallback(() => {
		setEditingId(null);
		reset({
			id_cliente: "",
			id_producto: "",
			fecha_vencimiento: "",
			estado: true,
		});
	}, [setEditingId, reset]);

	const handleEdit = useCallback(
		(item: Warranty) => {
			clearMessages();
			setEditingId(item.id_garantia);
			reset({
				id_cliente: String(item.id_cliente),
				id_producto: String(item.id_producto),
				fecha_vencimiento: item.fecha_vencimiento,
				estado: item.estado,
			});
			window.scrollTo({ top: 0, behavior: "smooth" });
		},
		[clearMessages, setEditingId, reset],
	);

	const onSubmit = handleSubmit(async (payload) => {
		const saved = await crud.saveItem(payload);
		if (saved) resetForm();
	});

	return {
		register,
		fieldErrors,
		isSubmitting,
		onSubmit,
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
		error: crud.error,
		successMsg: crud.successMsg,
		clearMessages,
		resetForm,
		handleEdit,
		recargar: crud.recargar,
		clients,
		products,
		loadingLookups,
		getClientLabel,
		getProductLabel,
	};
}
