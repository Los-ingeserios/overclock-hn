import { create } from "zustand";
import type { CatalogProduct } from "../types/products";
import { createJSONStorage, persist } from "zustand/middleware";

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

export function calculateCartTotals(items: CartItem[]) {
	const totalUnits = items.reduce((acc, item) => acc + item.quantity, 0);
	const subtotal = items.reduce((acc, item) => acc + item.precio_venta * item.quantity, 0);
	const isv = Number((subtotal * ISV_RATE).toFixed(2));
	const total = Number((subtotal + isv).toFixed(2));

	return { totalUnits, subtotal, isv, total };
}

export const useCartStore = create<CartState>()(
	persist(
		(set, get) => ({
			items: [],

			addItem: (product, quantity = 1) => {
				if (product.stock <= 0 || quantity <= 0) return false;

				const existing = get().items.find((i) => i.id_producto === product.id_producto);
				const price = Number(product.precio_venta);

				if (existing) {
					const nextQty = Math.min(product.stock, existing.quantity + quantity);
					if (nextQty === existing.quantity) return false;

					set((state) => ({
						items: state.items.map((item) =>
							item.id_producto === product.id_producto
								? { ...item, stock: product.stock, precio_venta: price, quantity: nextQty }
								: item,
						),
					}));
					return true;
				}

				const newItem: CartItem = {
					id_producto: product.id_producto,
					codigo_sku: product.codigo_sku,
					modelo: product.modelo,
					marca: product.id_marca?.nombre ?? "Sin marca",
					categoria: product.id_categoria?.nombre ?? "Sin categoría",
					precio_venta: price,
					stock: product.stock,
					url_img: product.url_img,
					quantity: Math.min(product.stock, quantity),
				};

				set((state) => ({ items: [...state.items, newItem] }));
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
						item.id_producto === productId ? { ...item, quantity: Math.min(item.stock, quantity) } : item,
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
