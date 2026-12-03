import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { purchaseService } from "../services/purchaseService";
import type { Purchase, PurchasePayload } from "../types/purchase";
import type { Supplier } from "../types/supplier";
import type { AdminProduct } from "../types/products";
import { useCrudResource, type CrudMessages } from "./useCrudResource";
import { purchaseSchema, type PurchaseFormInput } from "../schemas/purchase.schema";
import { parseApiError } from "../lib/apiError";
import { toast } from "../store/useToastStore";

const PURCHASE_MESSAGES: CrudMessages = {
	loadError: "No se pudieron cargar las compras.",
	createSuccess: "Compra a proveedor registrada correctamente.",
	createError: "No se pudo registrar la compra. Verifica que el número de compra sea único.",
	updateSuccess: () => "",
	updateError: "",
	deleteConfirm: () => "",
	deleteSuccess: () => "",
	deleteError: "",
};

export interface PurchaseLineItem {
	id_producto: string;
	cantidad: string;
	precio_compra: string;
	subtotal: number;
}

export function useAdminPurchases() {
	const [suppliers, setSuppliers] = useState<Supplier[]>([]);
	const [products, setProducts] = useState<AdminProduct[]>([]);
	const [loadingLookups, setLoadingLookups] = useState(true);
	const [lineItems, setLineItems] = useState<PurchaseLineItem[]>([]);
	const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);

	const [currentItem, setCurrentItem] = useState({
		id_producto: "",
		cantidad: "1",
		precio_compra: "",
	});

	const supplierMap = useMemo(() => {
		const map = new Map<number, Supplier>();
		for (const s of suppliers) map.set(s.id_proveedor, s);
		return map;
	}, [suppliers]);

	const productMap = useMemo(() => {
		const map = new Map<number, AdminProduct>();
		for (const p of products) map.set(p.id_producto, p);
		return map;
	}, [products]);

	const getSupplierLabel = useCallback(
		(id: number) => {
			const s = supplierMap.get(id);
			return s ? `${s.nombre} (RTN: ${s.rtn})` : `Proveedor #${id}`;
		},
		[supplierMap],
	);

	const getProductLabel = useCallback(
		(id: number) => {
			const p = productMap.get(id);
			return p ? `${p.modelo} (SKU: ${p.codigo_sku})` : `Producto #${id}`;
		},
		[productMap],
	);

	const filterPurchase = useCallback(
		(item: Purchase, q: string) =>
			String(item.id_compra).includes(q) ||
			item.numero_compra.toLowerCase().includes(q) ||
			getSupplierLabel(item.id_proveedor).toLowerCase().includes(q) ||
			String(item.total).includes(q),
		[getSupplierLabel],
	);

	const crud = useCrudResource<Purchase, PurchasePayload>({
		service: purchaseService,
		filterItem: filterPurchase,
		messages: PURCHASE_MESSAGES,
	});

	const { setError } = crud;

	useEffect(() => {
		let active = true;

		async function loadLookups() {
			try {
				const [supplierList, productList] = await Promise.all([
					purchaseService.getAllSuppliers(),
					purchaseService.getAllProducts(),
				]);
				if (!active) return;
				if (supplierList) setSuppliers(supplierList);
				if (productList) setProducts(productList);
			} catch (err) {
				if (active) setError(parseApiError(err, "No se pudieron cargar los proveedores o productos."));
			} finally {
				if (active) setLoadingLookups(false);
			}
		}

		void loadLookups();

		return () => {
			active = false;
		};
	}, [setError]);

	const subtotalGlobal = useMemo(
		() => Number(lineItems.reduce((acc, item) => acc + item.subtotal, 0).toFixed(2)),
		[lineItems],
	);

	const isvRate = 0.15;
	const montoIsvGlobal = useMemo(() => Number((subtotalGlobal * isvRate).toFixed(2)), [subtotalGlobal]);
	const totalGlobal = useMemo(
		() => Number((subtotalGlobal + montoIsvGlobal).toFixed(2)),
		[subtotalGlobal, montoIsvGlobal],
	);

	const {
		register,
		handleSubmit,
		setValue,
		reset,
		formState: { errors: fieldErrors, isSubmitting },
	} = useForm<PurchaseFormInput, unknown, PurchasePayload>({
		resolver: zodResolver(purchaseSchema),
		defaultValues: {
			id_proveedor: "",
			numero_compra: "",
			isv: 0.15,
			subtotal: 0,
			monto_isv: 0,
			total: 0,
			detalles_compras: [],
		},
	});

	useEffect(() => {
		setValue("subtotal", subtotalGlobal);
		setValue("monto_isv", montoIsvGlobal);
		setValue("total", totalGlobal);
		setValue("detalles_compras", lineItems as unknown as PurchaseFormInput["detalles_compras"]);
	}, [subtotalGlobal, montoIsvGlobal, totalGlobal, lineItems, setValue]);

	const handleSelectProduct = (idProd: string) => {
		const prod = productMap.get(Number(idProd));
		const suggestedPrice = prod?.precio_costo ? String(prod.precio_costo) : "";
		setCurrentItem((prev) => ({
			...prev,
			id_producto: idProd,
			precio_compra: suggestedPrice,
		}));
	};

	const addLineItem = () => {
		if (!currentItem.id_producto || !currentItem.cantidad || !currentItem.precio_compra) return;
		const cant = Number(currentItem.cantidad);
		const precio = Number(currentItem.precio_compra);

		if (!Number.isInteger(cant) || cant <= 0) {
			toast.warning("La cantidad debe ser un número entero mayor que cero.");
			return;
		}
		if (!Number.isFinite(precio) || precio <= 0) {
			toast.warning("El precio de compra debe ser mayor que cero.");
			return;
		}

		const sub = Number((cant * precio).toFixed(2));
		const newItem: PurchaseLineItem = {
			id_producto: currentItem.id_producto,
			cantidad: String(cant),
			precio_compra: String(precio),
			subtotal: sub,
		};

		setLineItems((prev) => [...prev, newItem]);
		setCurrentItem({ id_producto: "", cantidad: "1", precio_compra: "" });
	};

	const removeLineItem = (index: number) => {
		setLineItems((prev) => prev.filter((_, i) => i !== index));
	};

	const resetForm = useCallback(() => {
		setLineItems([]);
		setCurrentItem({ id_producto: "", cantidad: "1", precio_compra: "" });
		reset({
			id_proveedor: "",
			numero_compra: "",
			isv: 0.15,
			subtotal: 0,
			monto_isv: 0,
			total: 0,
			detalles_compras: [],
		});
	}, [reset]);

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
		page: crud.page,
		setPage: crud.setPage,
		hasNext: crud.hasNext,
		hasPrevious: crud.hasPrevious,
		loading: crud.loading,
		error: crud.error,
		successMsg: crud.successMsg,
		clearMessages: crud.clearMessages,
		resetForm,
		recargar: crud.recargar,
		suppliers,
		products,
		loadingLookups,
		getSupplierLabel,
		getProductLabel,
		lineItems,
		currentItem,
		setCurrentItem,
		handleSelectProduct,
		addLineItem,
		removeLineItem,
		subtotalGlobal,
		montoIsvGlobal,
		totalGlobal,
		selectedPurchase,
		setSelectedPurchase,
	};
}
