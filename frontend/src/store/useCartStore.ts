import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CatalogProduct, PromoProduct } from "../types/products";
import type { ActivePromoProduct } from "../types/promotion";
import { toast } from "./useToastStore";

export interface CartItem {
	id_producto: number;
	codigo_sku: string;
	modelo: string;
	marca: string;
	categoria: string;
	precio_venta: number;
	stock: number;
	url_img: string | null;
	quantity: number;
}

interface CartState {
	items: CartItem[];
	addItem: (product: CatalogProduct, quantity?: number) => boolean;
	updateQuantity: (productId: number, quantity: number) => void;
	removeItem: (productId: number) => void;
	clearCart: () => void;
}

export const ISV_RATE = 0.15;
export type ActivePromosMap = Record<number, ActivePromoProduct>;

export function calculateCartTotals(
	items: CartItem[],
	activePromosMap: ActivePromosMap = {},
) {
	const totalUnits = items.reduce((acc, item) => acc + item.quantity, 0);
	let subtotal = 0;
	let descuento = 0;

	for (const item of items) {
		const lineSubtotal = item.precio_venta * item.quantity;
		subtotal += lineSubtotal;

		const promo = activePromosMap[item.id_producto];
		if (promo && item.quantity >= (promo.cantidad_requerida ?? 1)) {
			const porcentaje = Number(promo.porcentaje_descuento) || 0;
			const tasa = porcentaje > 1 ? porcentaje / 100 : porcentaje;
			const lineDiscount = Number((lineSubtotal * tasa).toFixed(2));
			descuento += lineDiscount;
		}
	}

	const subtotalConDescuento = Number((subtotal - descuento).toFixed(2));
	const isv = Number((subtotalConDescuento * ISV_RATE).toFixed(2));
	const total = Number((subtotalConDescuento + isv).toFixed(2));

	return {
		totalUnits,
		subtotal: Number(subtotal.toFixed(2)),
		descuento: Number(descuento.toFixed(2)),
		subtotalConDescuento,
		isv,
		total,
	};
}

export const useCartStore = create<CartState>()(
	persist(
		(set, get) => ({
			items: [],

			addItem: (product, quantity = 1) => {
				if (product.stock <= 0 || quantity <= 0) {
					toast.warning("Este producto no tiene existencias disponibles.");
					return false;
				}

				const existing = get().items.find((i) => i.id_producto === product.id_producto);
				const promoProd = product as PromoProduct;

				const price = promoProd.precio_original
				 ? Number(promoProd.precio_original) 
				 : Number(product.precio_venta);

				if (existing) {
					const nextQty = Math.min(product.stock, existing.quantity + quantity);
					if (nextQty === existing.quantity) {
						toast.warning(
							`Ya tienes el máximo disponible (${product.stock} uds.) de este producto.`,
							"Límite de inventario",
						);
						return false;
					}

					set((state) => ({
						items: state.items.map((item) =>
							item.id_producto === product.id_producto
								? { ...item, stock: product.stock, precio_venta: price, quantity: nextQty }
								: item,
						),
					}));
					toast.success(`${product.modelo} (${nextQty} uds. en carrito)`, "Agregado al carrito");
					return true;
				}

				const addedQty = Math.min(product.stock, quantity);
				const newItem: CartItem = {
					id_producto: product.id_producto,
					codigo_sku: product.codigo_sku,
					modelo: product.modelo,
					marca: product.id_marca?.nombre ?? "Sin marca",
					categoria: product.id_categoria?.nombre ?? "Sin categoría",
					precio_venta: price,
					stock: product.stock,
					url_img: product.url_img,
					quantity: addedQty,
				};

				set((state) => ({ items: [...state.items, newItem] }));
				toast.success(
					addedQty > 1
						? `${addedQty}x ${product.modelo} agregados al carrito.`
						: `${product.modelo} agregado al carrito.`,
					"Agregado al carrito",
				);
				return true;
			},

			updateQuantity: (productId, quantity) => {
				if (quantity <= 0) {
					set((state) => ({
						items: state.items.filter((item) => item.id_producto !== productId),
					}));
					return;
				}

				set((state) => ({
					items: state.items.map((item) =>
						item.id_producto === productId
							? { ...item, quantity: Math.min(item.stock, quantity) }
							: item,
					),
				}));
			},

			removeItem: (productId) =>
				set((state) => ({
					items: state.items.filter((item) => item.id_producto !== productId),
				})),

			clearCart: () => set({ items: [] }),
		}),
		{
			name: "overclock-hn-cart",
			storage: createJSONStorage(() => localStorage),
			partialize: (state) => ({ items: state.items }),
		},
	),
);
