import { api } from "../lib/api";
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

export const checkoutService = {
	async procesarCheckout(payload: CheckoutPayload): Promise<CheckoutResponse> {
		const response = await api.post<CheckoutResponse>("/checkout/", payload);
		return response.data;
	},

	async getMisDirecciones(): Promise<MyAddress[]> {
		try {
			const response = await api.get<MyAddress[]>("/mis-direcciones/");
			return response.data;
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
			const response = await api.get<Card[]>("/tarjetas/");
			return response.data;
		} catch {
			return [];
		}
	},

	async crearMiTarjeta(data: NewCardPayload): Promise<Card> {
		const response = await api.post<Card>("/tarjetas/", data);
		return response.data;
	},

	async getSucursales(): Promise<Branch[]> {
		try {
			const response = await api.get<{ results?: Branch[] } | Branch[]>("/sucursales/");
			const list = Array.isArray(response.data) ? response.data : response.data.results || [];
			return list.filter((b) => b.estado !== false);
		} catch {
			return [];
		}
	},

	async getMetodosPago(): Promise<PaymentMethod[]> {
		try {
			const response = await api.get<{ results?: PaymentMethod[] } | PaymentMethod[]>("/metodos-pago/");
			const list = Array.isArray(response.data) ? response.data : response.data.results || [];
			if (list.length > 0) return list;
		} catch {
			// Fallback cuando el backend da 403 Forbidden a clientes
		}

		return [
			{
				id_metodo_pago: 1,
				nombre: "Tarjeta de Crédito / Débito",
				descripcion: "Pago en línea inmediato con tarjeta de crédito o débito.",
				condicion_pago: "Contado",
				numero_referencia: "REF-TARJETA",
				pago_con_tarjeta: true,
			},
			{
				id_metodo_pago: 2,
				nombre: "Efectivo / Pago contra entrega",
				descripcion: "Paga al recibir la entrega a domicilio o al retirar en sucursal.",
				condicion_pago: "Contado",
				numero_referencia: "REF-EFECTIVO",
				pago_con_tarjeta: false,
			},
		];
	},

	async getCiudades(): Promise<City[]> {
		try {
			const response = await api.get<{ results?: City[] } | City[]>("/ciudades/");
			if (Array.isArray(response.data)) return response.data;
			return response.data.results || [];
		} catch {
			return [];
		}
	},
};
