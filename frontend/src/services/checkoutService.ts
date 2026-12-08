import { api } from "../lib/api";
import { createCrudService } from "./createCrudService";
import type {
	CheckoutPayload,
	CheckoutResponse,
	MyAddress,
	NewAddressPayload,
	NewCardPayload,
} from "../types/checkout";
import type { Card } from "../types/card";
import type { Branch } from "../types/branch";
import type { PaymentMethod } from "../types/paymentMethod";
import type { City } from "../types/city";

const cardLookup = createCrudService<Card, NewCardPayload>("/tarjetas/");
const branchLookup = createCrudService<Branch, never>("/sucursales/");
const paymentMethodLookup = createCrudService<PaymentMethod, never>("/metodos-pago/");
const cityLookup = createCrudService<City, never>("/ciudades/");

export const checkoutService = {
	async procesarCheckout(payload: CheckoutPayload): Promise<CheckoutResponse> {
		const response = await api.post<CheckoutResponse>("/checkout/", payload);
		return response.data;
	},

	async getMisDirecciones(): Promise<MyAddress[]> {
		try {
			const response = await api.get<MyAddress[] | { results?: MyAddress[] }>("/mis-direcciones/");
			return Array.isArray(response.data) ? response.data : (response.data.results ?? []);
		} catch {
			return [];
		}
	},

	async crearMiDireccion(data: NewAddressPayload): Promise<MyAddress> {
		const response = await api.post<MyAddress>("/mis-direcciones/", data);
		return response.data;
	},

	async getMisTarjetas(): Promise<Card[]> {
		try {
			return await cardLookup.getAllPages();
		} catch {
			return [];
		}
	},

	async crearMiTarjeta(data: NewCardPayload): Promise<Card> {
		return cardLookup.create(data);
	},

	async getSucursales(): Promise<Branch[]> {
		try {
			const list = await branchLookup.getAllPages();
			return list.filter((b) => b.estado !== false);
		} catch {
			return [];
		}
	},

	async getMetodosPago(): Promise<PaymentMethod[]> {
		try {
			return await paymentMethodLookup.getAllPages();
		} catch {
			return [];
		}
	},

	async getCiudades(): Promise<City[]> {
		try {
			const list = await cityLookup.getAllPages();
			return list.filter((c) => c.estado !== false);
		} catch {
			return [];
		}
	},
};
