import { z } from "zod";

export const CONDICIONES_PAGO = ["Contado", "Credito"] as const;
export type CondicionPago = (typeof CONDICIONES_PAGO)[number];

export const paymentMethodSchema = z.object({
	nombre: z
		.string()
		.trim()
		.min(1, "El nombre del método de pago es obligatorio")
		.max(100, "Máximo 100 caracteres"),
	descripcion: z
		.string()
		.trim()
		.min(1, "La descripción es obligatoria")
		.max(100, "Máximo 100 caracteres"),
	condicion_pago: z.enum(CONDICIONES_PAGO, {
		message: "Selecciona una condición de pago válida",
	}),
	numero_referencia: z
		.string()
		.trim()
		.min(1, "El número de referencia es obligatorio")
		.max(50, "Máximo 50 caracteres"),
	pago_con_tarjeta: z.boolean().default(false),
});

export type PaymentMethodFormInput = z.input<typeof paymentMethodSchema>;
export type PaymentMethodPayload = z.output<typeof paymentMethodSchema>;