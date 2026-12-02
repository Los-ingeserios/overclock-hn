import { z } from "zod";


export const ESTADOS_PEDIDO = [
	"Pendiente",
	"Atrasado",
	"Completado",
	"Cancelado",
] as const;

export type EstadoPedido = (typeof ESTADOS_PEDIDO)[number];


export const updateOrderSchema = z
	.object({
		estado: z.enum(ESTADOS_PEDIDO).default("Pendiente"),

		entrega_domicilio: z.boolean().default(false),

		fecha_completacion: z
			.string()
			.trim()
			.nullable()
			.optional()
			.transform((val) => (val && val.trim().length > 0 ? val.trim() : null)),
	})
	.transform((data) => {
		
		if (data.estado !== "Completado") {
			return {
				...data,
				fecha_completacion: null,
			};
		}
		return data;
	})
	.refine(
		(data) => {
			if (data.estado === "Completado" && !data.fecha_completacion) {
				return false;
			}
			return true;
		},
		{
			message: "Debe indicar la fecha de completación cuando el pedido está completado",
			path: ["fecha_completacion"],
		},
	);


export type UpdateOrderFormInput = z.input<typeof updateOrderSchema>;
export type UpdateOrderPayload = z.output<typeof updateOrderSchema>;

export const orderSchema = updateOrderSchema;
export type OrderFormInput = UpdateOrderFormInput;
export type OrderPayload = UpdateOrderPayload;
