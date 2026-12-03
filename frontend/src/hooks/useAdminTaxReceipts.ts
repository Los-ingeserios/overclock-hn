import { useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { taxReceiptService } from "../services/taxReceiptService";
import type { TaxReceipt, TaxReceiptPayload } from "../types/taxReceipt";
import { useCrudResource, type CrudMessages } from "./useCrudResource";
import { taxReceiptSchema, type TaxReceiptFormInput } from "../schemas/taxReceipt.schema";

const TAX_RECEIPT_MESSAGES: CrudMessages = {
	loadError: "No se pudieron cargar los comprobantes fiscales SAR.",
	createSuccess: "Comprobante fiscal creado correctamente.",
	createError: "No se pudo crear el comprobante fiscal.",
	updateSuccess: (id) => `Comprobante fiscal #${id} actualizado correctamente.`,
	updateError: "No se pudo actualizar el comprobante fiscal.",
	deleteConfirm: (id) => `¿Seguro que deseas eliminar el comprobante fiscal #${id}?`,
	deleteSuccess: (id) => `Comprobante fiscal #${id} eliminado correctamente.`,
	deleteError: "Los comprobantes fiscales no se pueden eliminar si ya están asociados a facturas.",
};

const filterTaxReceipt = (item: TaxReceipt, q: string) =>
	item.correlativo_minimo.toLowerCase().includes(q) ||
	item.correlativo_maximo.toLowerCase().includes(q) ||
	item.fecha_limite.toLowerCase().includes(q) ||
	String(item.id_comprobante_fiscal).includes(q);

export function useAdminTaxReceipts() {
	const crud = useCrudResource<TaxReceipt, TaxReceiptPayload>({
		service: taxReceiptService,
		filterItem: filterTaxReceipt,
		messages: TAX_RECEIPT_MESSAGES,
	});

	const { setEditingId, clearMessages } = crud;

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors: fieldErrors, isSubmitting },
	} = useForm<TaxReceiptFormInput, unknown, TaxReceiptPayload>({
		resolver: zodResolver(taxReceiptSchema),
		defaultValues: {
			correlativo_minimo: "",
			correlativo_maximo: "",
			fecha_limite: "",
		},
	});

	const resetForm = useCallback(() => {
		setEditingId(null);
		reset({
			correlativo_minimo: "",
			correlativo_maximo: "",
			fecha_limite: "",
		});
	}, [setEditingId, reset]);

	const handleEdit = useCallback(
		(item: TaxReceipt) => {
			clearMessages();
			setEditingId(item.id_comprobante_fiscal);
			reset({
				correlativo_minimo: item.correlativo_minimo,
				correlativo_maximo: item.correlativo_maximo,
				fecha_limite: item.fecha_limite,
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
