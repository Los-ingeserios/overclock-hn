import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCrudResource, type CrudMessages } from "./useCrudResource";
import {
	updateOrderSchema,
	ESTADOS_PEDIDO,
	type UpdateOrderFormInput,
	type UpdateOrderPayload,
	type EstadoPedido,
} from "../schemas/order.schema";
import { orderService } from "../services/orderService";
import type {
	Order,
	InvoiceOption,
	InvoiceDetail,
	InvoiceItemDisplay,
	ProductOptionRef,
} from "../types/order";
import { parseApiError } from "../lib/apiError";

const ORDER_MESSAGES: CrudMessages = {
	loadError: "No se pudieron cargar los pedidos.",
	createSuccess: "Pedido registrado correctamente.",
	createError: "No se pudo registrar el pedido.",
	updateSuccess: (id) => `Pedido #${id} actualizado correctamente.`,
	updateError: "No se pudo actualizar la información del pedido.",
	deleteConfirm: (id) => `¿Seguro que deseas eliminar el pedido #${id}?`,
	deleteSuccess: (id) => `Pedido #${id} eliminado correctamente.`,
	deleteError:
		"No se pueden eliminar pedidos directamente. Utiliza la opción de cambiar estado a Cancelado.",
};

const DEFAULT_VALUES: UpdateOrderFormInput = {
	estado: "Pendiente",
	entrega_domicilio: false,
	fecha_completacion: "",
};

const getLocalToday = () => {
	const now = new Date();
	const offset = now.getTimezoneOffset() * 60000;
	return new Date(now.getTime() - offset).toISOString().split("T")[0];
};

export function useAdminOrders() {
	const [invoices, setInvoices] = useState<InvoiceOption[]>([]);
	const [products, setProducts] = useState<ProductOptionRef[]>([]);
	const [loadingOptions, setLoadingOptions] = useState(true);

	const [estadoFilter, setEstadoFilter] = useState<string>("TODOS");
	const [invoiceItems, setInvoiceItems] = useState<InvoiceItemDisplay[]>([]);

	const invoiceObjectMap = useMemo(() => {
		const map = new Map<number, InvoiceOption>();
		for (const inv of invoices) {
			map.set(inv.id_factura, inv);
		}
		return map;
	}, [invoices]);

	const productMap = useMemo(() => {
		const map = new Map<number, string>();
		for (const p of products) {
			const nombre = p.modelo || `Producto #${p.id_producto}`;
			const sku = p.codigo_sku ? ` (${p.codigo_sku})` : "";
			map.set(p.id_producto, `${nombre}${sku}`);
		}
		return map;
	}, [products]);

	const getInvoiceParts = useCallback(
		(id: number) => {
			const inv = invoiceObjectMap.get(id);
			const numero = inv?.numero_factura ? `Factura #${inv.numero_factura}` : `Factura #${id}`;
			const cliente = inv?.cliente_nombre ?? "";
			return { numero, cliente };
		},
		[invoiceObjectMap],
	);

	const getInvoiceLabel = useCallback(
		(id: number) => {
			const { numero, cliente } = getInvoiceParts(id);
			return cliente ? `${numero} - ${cliente}` : numero;
		},
		[getInvoiceParts],
	);

	const passthroughFilter = useCallback(() => true, []);

	const crud = useCrudResource<Order, UpdateOrderPayload>({
		service: orderService,
		filterItem: passthroughFilter,
		messages: ORDER_MESSAGES,
	});

	const { setError: setCrudError } = crud;

	useEffect(() => {
		let active = true;

		Promise.all([
			orderService.getInvoicesOptions().catch(() => []),
			orderService.getProductsOptions().catch(() => []),
		])
			.then(([invList, prodList]) => {
				if (!active) return;
				if (invList) setInvoices(invList);
				if (prodList) setProducts(prodList);
			})
			.catch((err) => {
				if (active) {
					setCrudError(
						parseApiError(err, "No se pudieron cargar los datos auxiliares de facturas."),
					);
				}
			})
			.finally(() => {
				if (active) setLoadingOptions(false);
			});

		return () => {
			active = false;
		};
	}, [setCrudError]);

	const {
		register,
		control,
		handleSubmit,
		reset,
		setValue,
		setError: setFieldError,
		formState: { errors: fieldErrors, isSubmitting },
	} = useForm<UpdateOrderFormInput, unknown, UpdateOrderPayload>({
		resolver: zodResolver(updateOrderSchema),
		defaultValues: DEFAULT_VALUES,
	});

	const estadoForm = useWatch({ control, name: "estado" });
	const entregaForm = useWatch({ control, name: "entrega_domicilio" });
	const fechaCompletacionForm = useWatch({ control, name: "fecha_completacion" });

	const selectedOrder = useMemo(() => {
		if (crud.editingId === null) return null;
		return crud.items.find((o) => o.id_pedido === crud.editingId) ?? null;
	}, [crud.editingId, crud.items]);

	useEffect(() => {
		if (estadoForm === "Completado") {
			if (!fechaCompletacionForm || fechaCompletacionForm.trim() === "") {
				setValue("fecha_completacion", getLocalToday(), { shouldValidate: true });
			}
		} else if (fechaCompletacionForm !== "") {
			setValue("fecha_completacion", "", { shouldValidate: true });
		}
	}, [estadoForm, fechaCompletacionForm, setValue]);

	const loadInvoiceItems = useCallback(
		(facturaId: number) => {
			if (!facturaId) {
				setInvoiceItems([]);
				return;
			}

			const inv = invoiceObjectMap.get(facturaId);
			const matchedDetails: InvoiceDetail[] = inv?.detalles_facturas || [];

			const displayList: InvoiceItemDisplay[] = matchedDetails.map((d) => {
				const prodName = productMap.get(Number(d.id_producto)) || `Producto #${d.id_producto}`;
				const pu = Number(d.precio_venta) || 0;
				const cant = Number(d.cantidad) || 0;
				const desc = Number(d.monto_descuento ?? d.descuento) || 0;
				const sub = Number(d.subtotal_descuento ?? d.subtotal) || cant * pu - desc;

				return {
					id_detalle_factura: d.id_detalle_factura,
					id_producto: d.id_producto,
					producto_nombre: prodName,
					cantidad: cant,
					precio_unitario: pu,
					monto_descuento: desc,
					subtotal_final: sub,
				};
			});

			setInvoiceItems(displayList);
		},
		[invoiceObjectMap, productMap],
	);

	const resetForm = useCallback(() => {
		crud.setEditingId(null);
		setInvoiceItems([]);
		reset(DEFAULT_VALUES);
	}, [crud, reset]);

	const handleEdit = (item: Order) => {
		crud.clearMessages();
		crud.setEditingId(item.id_pedido);

		const fechaComp =
			item.estado === "Completado"
				? item.fecha_completacion
					? item.fecha_completacion.split("T")[0]
					: getLocalToday()
				: "";

		reset({
			estado: item.estado as EstadoPedido,
			entrega_domicilio: item.entrega_domicilio,
			fecha_completacion: fechaComp,
		});

		loadInvoiceItems(item.id_factura);
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	const onSubmit = handleSubmit(async (payload) => {
		if (payload.estado === "Completado" && !payload.fecha_completacion) {
			setFieldError("fecha_completacion", {
				type: "manual",
				message: "Debe indicar la fecha de completación cuando el pedido está completado.",
			});
			return;
		}

		const localToday = getLocalToday();
		const fechaCompletacionConHora =
			payload.estado === "Completado" && payload.fecha_completacion
				? payload.fecha_completacion === localToday
					? new Date().toISOString()
					: `${payload.fecha_completacion}T23:59:59`
				: null;

		const saved = await crud.saveItem({
			...payload,
			fecha_completacion: fechaCompletacionConHora,
		});
		if (saved) resetForm();
	});

	const filtered = useMemo(() => {
		let list = crud.items;

	
		if (estadoFilter !== "TODOS") {
			list = list.filter((item) => item.estado === estadoFilter);
		}

		const rawQuery = crud.search.trim().toLowerCase();
		if (rawQuery) {
		
			const exactIdMatch = /^(?:pedidos?\s*#?|#)\s*(\d+)$/i.exec(rawQuery);
			if (exactIdMatch) {
				const targetId = Number(exactIdMatch[1]);
				return list.filter((item) => item.id_pedido === targetId);
			}

	
			const cleanedQuery = rawQuery
				.replace(/\b(pedidos?|facturas?|l\.)\b/gi, " ")
				.replace(/#/g, " ")
				.trim();

			const tokens = cleanedQuery.split(/\s+/).filter(Boolean);

			if (tokens.length > 0) {
				list = list.filter((item) => {
					const pedidoId = String(item.id_pedido);
					const facturaId = String(item.id_factura);
					const facturaLabel = getInvoiceLabel(item.id_factura).toLowerCase();
					const estado = item.estado.toLowerCase();
					const totalStr = String(item.total);
					const fechaE = (item.fecha_emision ?? "").toLowerCase();
					const modalidad = item.entrega_domicilio ? "domicilio envio" : "retiro presencial";

					return tokens.every(
						(token) =>
							pedidoId.includes(token) ||
							facturaId.includes(token) ||
							facturaLabel.includes(token) ||
							estado.includes(token) ||
							totalStr.includes(token) ||
							fechaE.includes(token) ||
							modalidad.includes(token),
					);
				});
			}
		}

		return list;
	}, [crud.items, crud.search, estadoFilter, getInvoiceLabel]);

	const stats = useMemo(() => {
		const all = crud.items;
		return {
			total: crud.totalCount,
			pendientes: all.filter((o) => o.estado === "Pendiente").length,
			atrasados: all.filter((o) => o.estado === "Atrasado").length,
			completados: all.filter((o) => o.estado === "Completado").length,
			cancelados: all.filter((o) => o.estado === "Cancelado").length,
		};
	}, [crud.items, crud.totalCount]);

	return {
		register,
		control,
		fieldErrors,
		isSubmitting,
		estadoForm,
		entregaForm,
		onSubmit,
		setValue,

		invoices,
		loadingOptions,
		getInvoiceLabel,
		getInvoiceParts,

		selectedOrder,
		invoiceItems,

		estadoFilter,
		setEstadoFilter,
		ESTADOS_PEDIDO,

		stats,

		filtered,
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

		clearMessages: crud.clearMessages,
		resetForm,
		handleEdit,
		recargar: crud.recargar,
	};
}
