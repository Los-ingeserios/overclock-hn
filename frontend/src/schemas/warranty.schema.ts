import { z } from "zod";

export const warrantySchema = z.object({
	id_cliente: z
		.string()
		.min(1, "Selecciona un cliente")
		.refine((val) => Number.isInteger(Number(val)) && Number(val) > 0, "Cliente inválido")
		.transform(Number),
	id_producto: z
		.string()
		.min(1, "Selecciona un producto")
		.refine((val) => Number.isInteger(Number(val)) && Number(val) > 0, "Producto inválido")
		.transform(Number),
	fecha_vencimiento: z.string().min(1, "La fecha de vencimiento es requerida"),
	estado: z.boolean().default(true),
});

export type WarrantyFormInput = z.input<typeof warrantySchema>;
export type WarrantyPayload = z.output<typeof warrantySchema>;