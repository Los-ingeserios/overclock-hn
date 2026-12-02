import { z } from "zod";

export const warrantySchema = z.object({
	fecha_vencimiento: z.string().min(1, "La fecha de vencimiento es requerida"),
	estado: z.boolean().default(true),
});

export type WarrantyFormInput = z.input<typeof warrantySchema>;
export type WarrantyPayload = z.output<typeof warrantySchema>;