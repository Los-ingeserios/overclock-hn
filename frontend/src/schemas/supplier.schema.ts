import { z } from "zod";

export const supplierSchema = z.object({
	id_direccion: z
		.string()
		.nullable()
		.optional()
		.transform((val) => {
			if (!val || val.trim() === "") return null;
			const n = Number(val);
			return Number.isFinite(n) && n > 0 ? n : null;
		}),
	rtn: z
		.string()
		.trim()
		.length(14, "El RTN debe tener exactamente 14 dígitos")
		.regex(/^\d+$/, "El RTN solo debe contener números"),
	nombre: z
		.string()
		.trim()
		.min(1, "El nombre del proveedor es requerido")
		.max(100, "El nombre no puede superar 100 caracteres"),
	telefono: z
		.string()
		.trim()
		.min(8, "El teléfono debe tener al menos 8 dígitos")
		.max(20, "El teléfono no puede superar 20 caracteres"),
	correo: z
		.string()
		.trim()
		.email("Ingresa un correo electrónico válido")
		.max(50, "El correo no puede superar 50 caracteres"),
	estado: z.boolean().default(true),
});

export type SupplierFormInput = z.input<typeof supplierSchema>;
export type SupplierPayload = z.output<typeof supplierSchema>;