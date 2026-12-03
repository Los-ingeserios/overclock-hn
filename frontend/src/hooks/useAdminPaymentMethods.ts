import { useCallback, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
	CONDICIONES_PAGO,
	paymentMethodSchema,
	type CondicionPago,
	type PaymentMethodFormInput,
	type PaymentMethodPayload,
} from "../schemas/paymentMethod.schema";
import { paymentMethodService } from "../services/paymentMethodService";
import type { PaymentMethod } from "../types/paymentMethod";
import { useCrudResource, type CrudMessages } from "./useCrudResource";

const PAYMENT_METHOD_MESSAGES: CrudMessages = {
	loadError: "No se pudieron cargar los métodos de pago.",
	createSuccess: "Método de pago registrado correctamente.",
	createError: "No se pudo registrar el método de pago.",
	updateSuccess: (id) => `Método de pago #${id} actualizado.`,
	updateError: "No se pudo actualizar el método de pago.",
	deleteConfirm: (id) => `¿Eliminar el método de pago #${id}?`,
	deleteSuccess: (id) => `Método de pago #${id} eliminado.`,
	deleteError: "No se pudo eliminar el método de pago.",
};

const DEFAULT_VALUES: PaymentMethodFormInput = {
	nombre: "",
	descripcion: "",
	condicion_pago: "Contado",
	numero_referencia: "",
	pago_con_tarjeta: false,
};

const neutralFilter = () => true;

export function useAdminPaymentMethods() {
	const [condicionFilter, setCondicionFilter] = useState<"" | CondicionPago>("");

	const crud = useCrudResource<PaymentMethod, PaymentMethodPayload>({
		service: paymentMethodService,
		filterItem: neutralFilter,
		messages: PAYMENT_METHOD_MESSAGES,
	});

	const { setEditingId } = crud;

	const {
		register,
		handleSubmit,
		reset,
		control,
		formState: { errors: fieldErrors, isSubmitting },
	} = useForm<PaymentMethodFormInput, unknown, PaymentMethodPayload>({
		resolver: zodResolver(paymentMethodSchema),
		defaultValues: DEFAULT_VALUES,
	});

	const pagoConTarjetaActual = useWatch({ control, name: "pago_con_tarjeta" }) ?? false;

	const resetForm = useCallback(() => {
		setEditingId(null);
		reset(DEFAULT_VALUES);
	}, [setEditingId, reset]);

	const handleEdit = useCallback(
		(item: PaymentMethod) => {
			setEditingId(item.id_metodo_pago);
			reset({
				nombre: item.nombre,
				descripcion: item.descripcion ?? "",
				condicion_pago: item.condicion_pago,
				numero_referencia: item.numero_referencia,
				pago_con_tarjeta: item.pago_con_tarjeta,
			});
		},
		[setEditingId, reset],
	);

	const onSubmit = handleSubmit(async (payload) => {
		const saved = await crud.saveItem(payload);
		if (saved) resetForm();
	});

	const filtered = useMemo(() => {
		const q = crud.search.trim().toLowerCase();

		return crud.items.filter((item) => {
			if (condicionFilter && item.condicion_pago !== condicionFilter) {
				return false;
			}
			if (!q) return true;

			return (
				String(item.id_metodo_pago).includes(q) ||
				item.nombre.toLowerCase().includes(q) ||
				(item.descripcion ?? "").toLowerCase().includes(q) ||
				item.numero_referencia.toLowerCase().includes(q) ||
				item.condicion_pago.toLowerCase().includes(q) ||
				(item.pago_con_tarjeta ? "tarjeta" : "sin tarjeta").includes(q)
			);
		});
	}, [crud.items, crud.search, condicionFilter]);

	return {
		register,
		fieldErrors,
		isSubmitting,
		pagoConTarjetaActual,
		editingId: crud.editingId,
		deletingId: crud.deletingId,
		onSubmit,
		resetForm,
		handleEdit,
		handleDelete: crud.deleteItem,
		filtered,
		condicionFilter,
		setCondicionFilter,
		CONDICIONES_PAGO,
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
	};
}
