import { z } from "zod";

export const checkoutFormSchema = z
	.object({
		entrega_domicilio: z.boolean().default(true),
		id_direccion_envio: z.number().nullable().optional(),
		id_sucursal: z.number().nullable().optional(),
		observaciones_envio: z.string().max(500, "Máximo 500 caracteres").nullable().optional(),
		id_metodo_pago: z
                    .string()
                    .min(1, "Debes seleccionar ciudad")
                    .refine((val) => Number.isInteger(Number(val)) && Number(val) > 0, "Ciudad invalida")
                    .transform(Number),
//metodo pago
		id_tarjeta: z.number().nullable().optional(),
	})
	.refine(
		(data) => {
			if (data.entrega_domicilio) {
				return !!data.id_direccion_envio && data.id_direccion_envio > 0;
			}
			return true;
		},
		{
			message: "Debe seleccionar una dirección de envío para la entrega a domicilio",
			path: ["id_direccion_envio"],
		},
	)
	.refine(
		(data) => {
			if (!data.entrega_domicilio) {
				return !!data.id_sucursal && data.id_sucursal > 0;
			}
			return true;
		},
		{
			message: "Debe seleccionar una sucursal para el retiro en tienda",
			path: ["id_sucursal"],
		},
	);

export type CheckoutFormInput = z.input<typeof checkoutFormSchema>;
export type CheckoutFormPayload = z.output<typeof checkoutFormSchema>;

export const newAddressSchema = z.object({
	id_ciudad: z.string()
                    .min(1, "Debes seleccionar un metodo de pago")
                    .refine((val) => Number.isInteger(Number(val)) && Number(val) > 0, "Metodo de pago inválido")
                    .transform(Number),

	calle: z.string().min(5, "La calle debe tener al menos 5 caracteres"),
	referencias: z.string().optional(),
	predeterminada: z.boolean().default(false),
});

export type NewAddressFormInput = z.input<typeof newAddressSchema>;

export const newCardSchema = z.object({
	nombre_titular: z.string().min(3, "El nombre del titular es requerido"),
	numero_tarjeta: z
		.string()
		.min(15, "Número de tarjeta inválido (mínimo 15 dígitos)")
		.max(16, "Máximo 16 dígitos")
		.regex(/^\d+$/, "Solo debe contener números"),
	fecha_vencimiento: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Seleccione una fecha válida"),
	cvv: z
		.string()
		.min(3, "CVV de 3 o 4 dígitos")
		.max(4, "CVV de 3 o 4 dígitos")
		.regex(/^\d+$/, "Solo números"),
	tipo_tarjeta: z.enum(["Credito", "Debito"],),
});

export type NewCardFormInput = z.input<typeof newCardSchema>;



