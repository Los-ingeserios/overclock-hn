import { z } from "zod";

export const checkoutFormSchema = z
	.object({
		entrega_domicilio: z.boolean().default(true),
		id_direccion_envio: z.number().nullable().optional(),
		id_sucursal: z.number().nullable().optional(),
		observaciones_envio: z.string().max(500, "Máximo 500 caracteres").nullable().optional(),
		id_metodo_pago: z
			.string()
			.min(1, "Debes seleccionar un método de pago")
			.refine((val) => Number.isInteger(Number(val)) && Number(val) > 0, "Método de pago inválido")
			.transform(Number),
		id_tarjeta: z.number().nullable().optional(),
	})
	.refine((data) => !data.entrega_domicilio || (!!data.id_direccion_envio && data.id_direccion_envio > 0), {
		message: "Debe seleccionar una dirección de envío para la entrega a domicilio",
		path: ["id_direccion_envio"],
	})
	.refine((data) => data.entrega_domicilio || (!!data.id_sucursal && data.id_sucursal > 0), {
		message: "Debe seleccionar una sucursal para el retiro en tienda",
		path: ["id_sucursal"],
	});

export type CheckoutFormInput = z.input<typeof checkoutFormSchema>;
export type CheckoutFormPayload = z.output<typeof checkoutFormSchema>;

export const newAddressSchema = z.object({
	id_ciudad: z
		.number({ message: "Debes seleccionar una ciudad" })
		.int("Ciudad inválida")
		.positive("Debes seleccionar una ciudad"),
	calle: z
		.string()
		.trim()
		.min(5, "La calle o colonia debe tener al menos 5 caracteres")
		.max(100, "La calle no puede superar los 100 caracteres"),
	referencias: z
		.string()
		.trim()
		.max(500, "Las referencias no pueden superar los 500 caracteres")
		.optional()
		.transform((val) => val || undefined),
	predeterminada: z.boolean().default(false),
});

export type NewAddressFormInput = z.input<typeof newAddressSchema>;

export const newCardSchema = z.object({
	nombre_titular: z.string().trim().min(3, "El nombre del titular es requerido").max(100, "Máximo 100 caracteres"),
	numero_tarjeta: z
		.string()
		.trim()
		.regex(/^\d{13,19}$/, "El número de tarjeta debe contener entre 13 y 19 dígitos"),
	fecha_vencimiento: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Seleccione una fecha de vencimiento válida"),
	cvv: z
		.string()
		.trim()
		.regex(/^\d{3,4}$/, "El CVV debe contener 3 o 4 dígitos"),
	tipo_tarjeta: z.enum(["Credito", "Debito"]),
});

export type NewCardFormInput = z.input<typeof newCardSchema>;
