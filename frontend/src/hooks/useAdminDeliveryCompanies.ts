import { useCallback } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCrudResource, type CrudMessages } from "./useCrudResource";
import {
	deliveryCompanySchema,
	type DeliveryCompanyFormInput,
	type DeliveryCompanyPayload,
} from "../schemas/deliveryCompany.schema";
import { deliveryCompanyService } from "../services/deliveryCompanyService";
import type { DeliveryCompany } from "../types/deliveryCompany";

const DELIVERY_COMPANY_MESSAGES: CrudMessages = {
	loadError: "No se pudieron cargar las empresas repartidoras.",
	createSuccess: "Empresa repartidora creada correctamente.",
	createError: "No se pudo registrar la empresa repartidora. Verifica que el RTN no esté duplicado.",
	updateSuccess: (id) => `Empresa repartidora #${id} actualizada correctamente.`,
	updateError: "No se pudo actualizar la información de la empresa repartidora.",
	deleteConfirm: (id) => `¿Seguro que deseas eliminar la empresa repartidora #${id}?`,
	deleteSuccess: (id) => `Empresa repartidora #${id} eliminada correctamente.`,
	deleteError: "No se pudo eliminar la empresa repartidora. Verifica que no tenga repartidores o envíos asociados.",
};

const getLocalToday = () => {
	const now = new Date();
	const offset = now.getTimezoneOffset() * 60000;
	return new Date(now.getTime() - offset).toISOString().split("T")[0];
};

const getDefaultValues = (): DeliveryCompanyFormInput => ({
	id_direccion: "",
	rtn: "",
	nombre: "",
	correo: "",
	telefono: "",
	fecha_registro: getLocalToday(),
	estado: true,
});

const filterDeliveryCompany = (item: DeliveryCompany, q: string) =>
	item.nombre.toLowerCase().includes(q) ||
	item.rtn.includes(q) ||
	item.correo.toLowerCase().includes(q) ||
	item.telefono.includes(q);

export function useAdminDeliveryCompanies() {
	const crud = useCrudResource<DeliveryCompany, DeliveryCompanyPayload>({
		service: deliveryCompanyService,
		filterItem: filterDeliveryCompany,
		messages: DELIVERY_COMPANY_MESSAGES,
	});

	const { setEditingId, clearMessages } = crud;

	const {
		register,
		control,
		handleSubmit,
		reset,
		formState: { errors: fieldErrors, isSubmitting },
	} = useForm<DeliveryCompanyFormInput, unknown, DeliveryCompanyPayload>({
		resolver: zodResolver(deliveryCompanySchema),
		defaultValues: getDefaultValues(),
	});

	const estadoActual = useWatch({ control, name: "estado" });

	const resetForm = useCallback(() => {
		setEditingId(null);
		reset(getDefaultValues());
	}, [setEditingId, reset]);

	const handleEdit = useCallback(
		(item: DeliveryCompany) => {
			clearMessages();
			setEditingId(item.id_empresa);
			reset({
				id_direccion: item.id_direccion ? String(item.id_direccion) : "",
				rtn: item.rtn,
				nombre: item.nombre,
				correo: item.correo,
				telefono: item.telefono,
				fecha_registro: item.fecha_registro,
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
