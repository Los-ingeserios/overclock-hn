import { createCrudService } from "./createCrudService";
import type { Payment, PaymentMethodOptionRef } from "../types/payment";

const metodosPagoLookupService = createCrudService<PaymentMethodOptionRef, never>("/metodos-pago/");

export const paymentService = {
	...createCrudService<Payment, never>("/pagos/"),

	getMetodosPagoOptions: async (): Promise<PaymentMethodOptionRef[]> => {
		try {
			const res = await metodosPagoLookupService.getAll(1);
			return res.results;
		} catch {
			return [];
		}
	},
};
