import { useCallback } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { sellerService } from "../services/sellerService";
import type { Seller, SellerPayload } from "../types/seller";
import { useCrudResource, type CrudMessages } from "./useCrudResource";
import { sellerSchema, type SellerFormInput } from "../schemas/seller.schema";
import { formatClientName } from "../lib/format";

const SELLER_MESSAGES: CrudMessages = {
	loadError: "No se pudieron cargar los vendedores.",
	createSuccess: "Vendedor creado correctamente.",
	createError: "No se pudo crear el vendedor.",
	updateSuccess: (id) => `Vendedor #${id} actualizado correctamente.`,
	updateError: "No se pudo actualizar el vendedor.",
	deleteConfirm: (id) => `¿Seguro que deseas eliminar al vendedor #${id}?`,
	deleteSuccess: (id) => `Vendedor #${id} eliminado correctamente.`,
	deleteError: "No se pudo eliminar el vendedor. Verifica si tiene facturas asociadas.",
};

const filterSeller = (item: Seller, q: string) => {
	const nombreCompleto = formatClientName(item).toLowerCase();
	return nombreCompleto.includes(q) || item.dni.toLowerCase().includes(q) || item.telefono.toLowerCase().includes(q);
};

export function useAdminSellers() {
	const crud = useCrudResource<Seller, SellerPayload>({
		service: sellerService,
		filterItem: filterSeller,
		messages: SELLER_MESSAGES,
	});

	const { setEditingId, clearMessages } = crud;

	const {
		register,
		control,
		handleSubmit,
		reset,
		formState: { errors: fieldErrors, isSubmitting },
	} = useForm<SellerFormInput, unknown, SellerPayload>({
		resolver: zodResolver(sellerSchema),
		defaultValues: {
			dni: "",
			primer_nombre: "",
			segundo_nombre: "",
			primer_apellido: "",
			segundo_apellido: "",
			fecha_contratacion: "",
			fecha_nacimiento: "",
			telefono: "",
			estado: true,
		},
	});

	const estadoActual = useWatch({ control, name: "estado" });

	const resetForm = useCallback(() => {
		setEditingId(null);
		reset({
			dni: "",
			primer_nombre: "",
			segundo_nombre: "",
			primer_apellido: "",
			segundo_apellido: "",
			fecha_contratacion: "",
			fecha_nacimiento: "",
			telefono: "",
			estado: true,
		});
	}, [setEditingId, reset]);

	const handleEdit = useCallback(
		(item: Seller) => {
			clearMessages();
			setEditingId(item.id_vendedor);
			reset({
				dni: item.dni,
				primer_nombre: item.primer_nombre,
				segundo_nombre: item.segundo_nombre || "",
				primer_apellido: item.primer_apellido,
				segundo_apellido: item.segundo_apellido || "",
				fecha_contratacion: item.fecha_contratacion,
				fecha_nacimiento: item.fecha_nacimiento,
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
		clearMessages,
		resetForm,
		handleEdit,
		handleDelete,
		recargar: crud.recargar,
	};
}
