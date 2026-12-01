import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCrudResource, type CrudMessages } from "./useCrudResource";
import {
	orderSchema,
	type OrderFormInput,
	type OrderPayload,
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
	createError:
		"No se pudo registrar el pedido. Verifica la información ingresada.",
	updateSuccess: (id) => `Pedido #${id} actualizado correctamente.`,
	updateError: "No se pudo actualizar la información del pedido.",
	deleteConfirm: (id) => `¿Seguro que deseas eliminar el pedido #${id}?`,
	deleteSuccess: (id) => `Pedido #${id} eliminado correctamente.`,
	deleteError:
		"No se pudo eliminar el pedido. Verifica que no esté asociado a envíos activos.",
};

const TODAY_DATE = new Date().toISOString().split("T")[0];

const DEFAULT_VALUES: OrderFormInput = {
	id_factura: "",
	fecha_emision: TODAY_DATE,
	fecha_completacion: "",
	importe_exonerado: "0.0000",
	importe_exento: "0.0000",
	importe_gravado: "0.0000",
	descuentos: "0.0000",
	subtotal: "0.0000",
	isv: "0.15",
	monto_isv: "0.0000",
	total: "0.0000",
	entrega_domicilio: false,
	estado: "Pendiente",
	detalles_pedidos: [],
};

export function useAdminOrders() {
	// Opciones auxiliares
	const [invoices, setInvoices] = useState<InvoiceOption[]>([]);
	const [products, setProducts] = useState<ProductOptionRef[]>([]);
	const [loadingOptions, setLoadingOptions] = useState(true);

	// Filtro adicional por estado de pedido
	const [estadoFilter, setEstadoFilter] = useState<string>("TODOS");

	// Ítems traídos de la factura seleccionada (Lectura únicamente)
	const [invoiceItems, setInvoiceItems] = useState<InvoiceItemDisplay[]>([]);

	// Mapeos rápidos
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

	const invoiceMap = useMemo(() => {
		const map = new Map<number, string>();
		for (const inv of invoices) {
			const num = inv.numero_factura ? `Factura #${inv.numero_factura}` : `Factura #${inv.id_factura}`;
			const cliente = inv.cliente_nombre ? ` - ${inv.cliente_nombre}` : "";
			map.set(inv.id_factura, `${num}${cliente}`);
		}
		return map;
	}, [invoices]);

	const getInvoiceLabel = useCallback(
		(id: number) => invoiceMap.get(id) ?? `Factura #${id}`,
		[invoiceMap],
	);

	// Función de filtrado por texto inteligente y estado
	const filterOrder = useCallback(
		(item: Order, q: string) => {
			const query = q.toLowerCase().trim();
			const tokens = query.split(/\s+/).filter(Boolean);

			const pedidoId = String(item.id_pedido);
			const facturaLabel = getInvoiceLabel(item.id_factura).toLowerCase();
			const estado = item.estado.toLowerCase();
			const totalStr = String(item.total);
			const fechaE = (item.fecha_emision ?? "").toLowerCase();

			const matchesText =
				tokens.length === 0 ||
				tokens.every((token) => {
					const cleanToken = token.replace(/^(pedidos?|pedido|#)+/gi, "").trim();
					const targetToken = cleanToken || token;

					return (
						pedidoId.includes(targetToken) ||
						facturaLabel.includes(token) ||
						estado.includes(token) ||
						totalStr.includes(token) ||
						fechaE.includes(token)
					);
				});

			if (estadoFilter !== "TODOS") {
				return matchesText && item.estado === estadoFilter;
			}

			return matchesText;
		},
		[getInvoiceLabel, estadoFilter],
	);

	const crud = useCrudResource<Order, OrderPayload>({
		service: orderService,
		filterItem: filterOrder,
		messages: ORDER_MESSAGES,
	});

	const { setError: setCrudError } = crud;

	// Carga de opciones auxiliares (facturas y catálogo de productos)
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
						parseApiError(
							err,
							"No se pudieron cargar los datos auxiliares de facturas.",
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
	}, [setCrudError]);

	// Configuración de React Hook Form
	const {
		register,
		control,
		handleSubmit,
		reset,
		setValue,
		setError: setFieldError,
		formState: { errors: fieldErrors, isSubmitting },
	} = useForm<OrderFormInput, unknown, OrderPayload>({
		resolver: zodResolver(orderSchema),
		defaultValues: DEFAULT_VALUES,
	});

	const estadoForm = useWatch({ control, name: "estado" });
	const entregaForm = useWatch({ control, name: "entrega_domicilio" });
	const selectedInvoiceId = useWatch({ control, name: "id_factura" });
	const fechaCompletacionForm = useWatch({ control, name: "fecha_completacion" });

	// Filtrado de Facturas Disponibles:
	// Un pedido representa la orden única amparada por 1 Factura (Relación 1:1 comercial).
	// Por ello, en el selector sólo se muestran facturas que NO tengan ya un pedido asignado.
	const availableInvoices = useMemo(() => {
		const usedInvoiceIds = new Set(
			crud.filtered
				.filter((order) => order.id_pedido !== crud.editingId)
				.map((order) => Number(order.id_factura)),
		);

		return invoices.filter((inv) => !usedInvoiceIds.has(inv.id_factura));
	}, [invoices, crud.filtered, crud.editingId]);

	// Efecto para gestionar de forma estricta la fecha de completación según el estado seleccionado
	useEffect(() => {
		if (estadoForm === "Completado") {
			if (!fechaCompletacionForm || fechaCompletacionForm.trim() === "") {
				setValue("fecha_completacion", TODAY_DATE, { shouldValidate: true });
			}
		} else {
			if (fechaCompletacionForm !== "") {
				setValue("fecha_completacion", "", { shouldValidate: true });
			}
		}
	}, [estadoForm, fechaCompletacionForm, setValue]);

	// Función para cargar los ítems de detalle de la factura seleccionada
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
				const sub = Number(d.subtotal_descuento ?? d.subtotal) || (cant * pu - desc);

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

	// Evento al seleccionar una Factura en el desplegable
	const handleSelectInvoice = useCallback(
		(facturaIdStr: string) => {
			const fId = Number(facturaIdStr);
			if (!fId) {
				setInvoiceItems([]);
				return;
			}

			const inv = invoiceObjectMap.get(fId);

			// 1. Validar si la factura ya tiene un pedido asociado
			const isAlreadyAssigned = crud.filtered.some(
				(o) => Number(o.id_factura) === fId && o.id_pedido !== crud.editingId,
			);

			if (isAlreadyAssigned) {
				setFieldError("id_factura", {
					type: "manual",
					message: "Esta factura ya tiene un pedido asignado. Selecciona una factura disponible.",
				});
				setInvoiceItems([]);
				return;
			}

			// 2. Validación por si la factura está cancelada o anulada
			if (inv?.estado === "Cancelada" || inv?.estado === "Anulada") {
				setFieldError("id_factura", {
					type: "manual",
					message: "No se puede seleccionar una factura que está cancelada o anulada.",
				});
				setInvoiceItems([]);
				return;
			}

			if (inv) {
				setValue("subtotal", String(inv.subtotal ?? "0.0000"));
				setValue("descuentos", String(inv.descuentos ?? "0.0000"));
				setValue("importe_gravado", String(inv.importe_gravado ?? "0.0000"));
				setValue("importe_exento", String(inv.importe_exento ?? "0.0000"));
				setValue("importe_exonerado", String(inv.importe_exonerado ?? "0.0000"));
				setValue("monto_isv", String(inv.monto_isv ?? "0.0000"));
				setValue("total", String(inv.total ?? "0.0000"));
				if (inv.fecha_emision) {
					setValue("fecha_emision", inv.fecha_emision.split("T")[0]);
				}
			}

			loadInvoiceItems(fId);
		},
		[invoiceObjectMap, setValue, loadInvoiceItems, setFieldError, crud.filtered, crud.editingId],
	);

	// Actualizar ítems si cambia la factura seleccionada
	useEffect(() => {
		if (selectedInvoiceId) {
			loadInvoiceItems(Number(selectedInvoiceId));
		}
	}, [selectedInvoiceId, loadInvoiceItems]);

	const resetForm = useCallback(() => {
		crud.setEditingId(null);
		setInvoiceItems([]);
		reset(DEFAULT_VALUES);
	}, [crud, reset]);

	const handleEdit = (item: Order) => {
		crud.clearMessages();
		crud.setEditingId(item.id_pedido);
		reset({
			id_factura: String(item.id_factura),
			fecha_emision: item.fecha_emision ? item.fecha_emision.split("T")[0] : TODAY_DATE,
			fecha_completacion: item.fecha_completacion ? item.fecha_completacion.split("T")[0] : "",
			importe_exonerado: String(item.importe_exonerado),
			importe_exento: String(item.importe_exento),
			importe_gravado: String(item.importe_gravado),
			descuentos: String(item.descuentos),
			subtotal: String(item.subtotal),
			isv: String(item.isv),
			monto_isv: String(item.monto_isv),
			total: String(item.total),
			entrega_domicilio: item.entrega_domicilio,
			estado: item.estado as EstadoPedido,
			detalles_pedidos: [],
		});
		loadInvoiceItems(item.id_factura);
	};

	const onSubmit = handleSubmit(async (payload) => {
		// Validación previa de fecha_completacion
		if (payload.estado === "Completado" && !payload.fecha_completacion) {
			setFieldError("fecha_completacion", {
				type: "manual",
				message: "Debe indicar la fecha de completación cuando el pedido está completado.",
			});
			return;
		}

		// Extraer los detalles de la factura seleccionada
		const inv = invoiceObjectMap.get(payload.id_factura);
		const rawDetails = inv?.detalles_facturas || [];

		// Mapear los detalles de la factura al formato que exige Django en detalles_pedidos
		const detalles_pedidos = rawDetails.map((d) => ({
			id_producto: Number(d.id_producto),
			id_promocion: d.id_promocion ? Number(d.id_promocion) : null,
			precio_venta: Number(d.precio_venta),
			cantidad: Number(d.cantidad),
			subtotal: Number(d.subtotal),
			descuento: Number(d.descuento ?? 0),
			monto_descuento: Number(d.monto_descuento ?? 0),
			subtotal_descuento: Number(d.subtotal_descuento ?? d.subtotal),
		}));

		if (detalles_pedidos.length === 0) {
			setFieldError("id_factura", {
				type: "manual",
				message: "La factura seleccionada no contiene productos para asociar al pedido.",
			});
			return;
		}

		const payloadToSend =
			crud.editingId !== null
				? payload
				: {
						...payload,
						detalles_pedidos,
				  };

		const saved = await crud.saveItem(payloadToSend as any);
		if (saved) resetForm();
	});

	const handleDelete = (id: number) => crud.deleteItem(id, resetForm);

	// Métricas KPI
	const stats = useMemo(() => {
		const all = crud.filtered;
		return {
			total: crud.totalCount,
			pendientes: all.filter((o) => o.estado === "Pendiente").length,
			atrasados: all.filter((o) => o.estado === "Atrasado").length,
			completados: all.filter((o) => o.estado === "Completado").length,
			cancelados: all.filter((o) => o.estado === "Cancelado").length,
		};
	}, [crud.filtered, crud.totalCount]);

	return {
		// Formulario
		register,
		control,
		fieldErrors,
		isSubmitting,
		estadoForm,
		entregaForm,
		onSubmit,
		setValue,
		handleSelectInvoice,

		// Opciones Auxiliares y Mapeos
		invoices: availableInvoices, // Se envían sólo las facturas disponibles (no asignadas a otros pedidos)
		allInvoices: invoices,
		loadingOptions,
		getInvoiceLabel,

		// Ítems de la Factura seleccionada (Sólo lectura)
		invoiceItems,

		// Filtros
		estadoFilter,
		setEstadoFilter,

		// Métricas
		stats,

		// Paginación y Estado CRUD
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

		// Acciones
		clearMessages: crud.clearMessages,
		resetForm,
		handleEdit,
		handleDelete,
		recargar: crud.recargar,
	};
}
