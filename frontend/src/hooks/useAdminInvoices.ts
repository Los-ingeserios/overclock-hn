import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { invoiceService } from "../services/invoiceService";
import type {
	Invoice,
	InvoicePayload,
	ComprobanteOption,
	SucursalOption,
	VendedorOption,
	ClienteOption,
	DetalleFacturaItem,
	ProductoOption,
	PromotionOption,
	PromotionProductOption,
	LineItemForm,
} from "../types/invoice";
import { useCrudResource, type CrudMessages } from "./useCrudResource";
import { invoiceSchema, type InvoiceFormInput } from "../schemas/invoice.schema";
import { parseApiError } from "../lib/apiError";

const INVOICE_MESSAGES: CrudMessages = {
	loadError: "No se pudieron cargar las facturas SAR.",
	createSuccess: "Factura SAR emitida y registrada correctamente.",
	createError: "No se pudo emitir la factura SAR.",
	updateSuccess: () => "Factura actualizada correctamente.",
	updateError: "No se pudo actualizar la factura.",
	deleteConfirm: (id) => `¿Seguro que deseas anular/eliminar la factura #${id}?`,
	deleteSuccess: (id) => `Factura #${id} eliminada correctamente.`,
	deleteError: "No se pudo eliminar la factura. Verifica si contiene pagos o relaciones asociadas.",
};

const filterInvoice = (item: Invoice, q: string) =>
	item.numero_factura.toLowerCase().includes(q) ||
	item.cai.toLowerCase().includes(q) ||
	String(item.id_factura).includes(q) ||
	String(item.total).includes(q);

export function useAdminInvoices() {
	const crud = useCrudResource<Invoice, InvoicePayload>({
		service: invoiceService,
		filterItem: filterInvoice,
		messages: INVOICE_MESSAGES,
	});

	const [comprobantes, setComprobantes] = useState<ComprobanteOption[]>([]);
	const [sucursales, setSucursales] = useState<SucursalOption[]>([]);
	const [vendedores, setVendedores] = useState<VendedorOption[]>([]);
	const [clientes, setClientes] = useState<ClienteOption[]>([]);
	const [detalles, setDetalles] = useState<DetalleFacturaItem[]>([]);
	const [productos, setProductos] = useState<ProductoOption[]>([]);
	const [promociones, setPromociones] = useState<PromotionOption[]>([]);
	const [promocionesProductos, setPromocionesProductos] = useState<PromotionProductOption[]>([]);
	const [loadingOptions, setLoadingOptions] = useState(false);

	const [lineItems, setLineItems] = useState<LineItemForm[]>([]);

	const loadOptions = useCallback(async () => {
		setLoadingOptions(true);
		try {
			const [cRes, sRes, vRes, clRes, dRes, pRes, promoRes, promoProdRes] = await Promise.all([
				invoiceService.getAllComprobantes(),
				invoiceService.getAllSucursales(),
				invoiceService.getAllVendedores(),
				invoiceService.getAllClientes(),
				invoiceService.getAllDetalles(),
				invoiceService.getAllProductos(),
				invoiceService.getAllPromociones(),
				invoiceService.getAllPromocionesProductos(),
			]);
			setComprobantes(cRes);
			setSucursales(sRes);
			setVendedores(vRes);
			setClientes(clRes);
			setDetalles(dRes);
			setProductos(pRes);
			setPromociones(promoRes);
			setPromocionesProductos(promoProdRes);
		} catch (err) {
			console.error("Error al cargar datos auxiliares de facturas:", err);
		} finally {
			setLoadingOptions(false);
		}
	}, []);

	useEffect(() => {
		loadOptions();
	}, [loadOptions]);

	const {
		register,
		handleSubmit,
		reset,
		setValue,
		watch,
		formState: { errors: fieldErrors, isSubmitting },
	} = useForm<InvoiceFormInput, unknown, InvoicePayload>({
		resolver: zodResolver(invoiceSchema),
		defaultValues: {
			id_comprobante_fiscal: "",
			cai: "",
			id_sucursal: "",
			id_vendedor: "",
			id_cliente: "",
			numero_factura: "",
			importe_exonerado: 0,
			importe_exento: 0,
			importe_gravado: 0,
			descuentos: 0,
			subtotal: 0,
			isv: 0.15,
			monto_isv: 0,
			total: 0,
		},
	});

	useEffect(() => {
		if (lineItems.length > 0) {
			const sumSubtotal = lineItems.reduce((acc, item) => acc + (item.cantidad * item.precio_venta), 0);
			const sumDescuentos = lineItems.reduce((acc, item) => acc + item.descuento, 0);

			setValue("subtotal", Number(sumSubtotal.toFixed(4)));
			setValue("descuentos", Number(sumDescuentos.toFixed(4)));
			setValue("importe_gravado", Number(Math.max(0, sumSubtotal - sumDescuentos).toFixed(4)));
		}
	}, [lineItems, setValue]);

	const subtotalWatch = watch("subtotal");
	const isvWatch = watch("isv");
	const descuentosWatch = watch("descuentos");
	const gravadoWatch = watch("importe_gravado");

	useEffect(() => {
		const sub = Number(subtotalWatch) || 0;
		const isvRate = Number(isvWatch) || 0;
		const desc = Number(descuentosWatch) || 0;

		const gravRaw = gravadoWatch !== undefined && gravadoWatch !== "" ? Number(gravadoWatch) : NaN;
		const grav = !Number.isNaN(gravRaw) ? Math.max(0, gravRaw) : Math.max(0, sub);

		const baseGravada = grav > 0 ? Math.max(0, grav - (desc <= grav ? desc : 0)) : 0;
		const calculatedIsv = Number((baseGravada * isvRate).toFixed(4));
		const calculatedTotal = Number((sub + calculatedIsv - desc).toFixed(4));

		setValue("monto_isv", calculatedIsv);
		setValue("total", Math.max(0, calculatedTotal));
	}, [subtotalWatch, gravadoWatch, isvWatch, descuentosWatch, setValue]);

	const getActiveProductPromotion = (idProd: number, basePrice: number) => {
		const today = new Date().toISOString().split("T")[0];
		const rels = promocionesProductos.filter((rel) => Number(rel.id_producto) === idProd);

		let maxDiscountPct = 0;
		let activePromoId: number | null = null;

		for (const rel of rels) {
			const promo = promociones.find((p) => Number(p.id_promocion) === Number(rel.id_promocion));
			if (!promo || !promo.estado) continue;

			const started = !promo.fecha_inicio || promo.fecha_inicio <= today;
			const notExpired = !promo.fecha_vencimiento || promo.fecha_vencimiento >= today;

			if (started && notExpired) {
				const pct = Number(promo.porcentaje_descuento) || 0;
				if (pct > maxDiscountPct) {
					maxDiscountPct = pct;
					activePromoId = promo.id_promocion;
				}
			}
		}

		if (maxDiscountPct > 0) {
			const calculatedDiscount = Number(((basePrice * maxDiscountPct) / 100).toFixed(2));
			return { discountAmount: calculatedDiscount, id_promocion: activePromoId, porcentaje: maxDiscountPct };
		}

		return { discountAmount: 0, id_promocion: null, porcentaje: 0 };
	};

	const addLineItem = (idProd: number, cant: number, precio: number, desc: number, idPromo?: number | null, pctPromo?: number) => {
		const prod = productos.find((p) => p.id_producto === idProd);
		if (!prod) return;

		const sub = cant * precio;
		const newItem: LineItemForm = {
			id_producto: idProd,
			modelo: prod.modelo,
			codigo_sku: prod.codigo_sku,
			cantidad: cant,
			precio_venta: precio,
			descuento: desc,
			subtotal: Math.max(0, sub - desc),
			id_promocion: idPromo ?? null,
			porcentaje_promo: pctPromo ?? 0,
		};

		setLineItems((prev) => [...prev, newItem]);
	};

	const removeLineItem = (index: number) => {
		setLineItems((prev) => prev.filter((_, i) => i !== index));
	};

	const resetForm = useCallback(() => {
		crud.setEditingId(null);
		setLineItems([]);
		reset({
			id_comprobante_fiscal: "",
			cai: "",
			id_sucursal: "",
			id_vendedor: "",
			id_cliente: "",
			numero_factura: "",
			importe_exonerado: 0,
			importe_exento: 0,
			importe_gravado: 0,
			descuentos: 0,
			subtotal: 0,
			isv: 0.15,
			monto_isv: 0,
			total: 0,
		});
	}, [crud, reset]);

	const onSubmit = handleSubmit(async (payload) => {
		crud.clearMessages();
		try {
			const savedInvoice = await invoiceService.create(payload);

			if (lineItems.length > 0 && savedInvoice && savedInvoice.id_factura) {
				await Promise.all(
					lineItems.map((item) =>
						invoiceService.createDetalle({
							id_factura: savedInvoice.id_factura,
							id_producto: item.id_producto,
							id_promocion: item.id_promocion ?? null,
							precio_venta: item.precio_venta,
							cantidad: item.cantidad,
							subtotal: item.cantidad * item.precio_venta,
							descuento: item.descuento,
							monto_descuento: item.descuento,
							subtotal_descuento: item.subtotal,
						}),
					),
				);
			}

			resetForm();
			await crud.recargar();
			await loadOptions();
		} catch (err) {
			console.error("Error al emitir la factura:", err);
			crud.setError(parseApiError(err, INVOICE_MESSAGES.createError));
		}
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
		handleDelete,
		recargar: crud.recargar,
		comprobantes,
		sucursales,
		vendedores,
		clientes,
		detalles,
		productos,
		promociones,
		promocionesProductos,
		loadingOptions,
		lineItems,
		addLineItem,
		removeLineItem,
		getActiveProductPromotion,
	};
}