import { z } from "zod";

export const MAX_BIRTH_DATE = `${new Date().getFullYear() - 18}-12-31`;

export const sellerSchema = z.object({
	dni: z
		.string()
		.trim()
		.length(13, "El DNI debe tener exactamente 13 dígitos")
		.regex(/^\d+$/, "El DNI solo debe contener números"),
	primer_nombre: z
		.string()
		.trim()
		.min(2, "El primer nombre debe tener al menos 2 caracteres")
		.max(100, "El primer nombre no puede superar los 100 caracteres"),
	segundo_nombre: z
		.string()
		.trim()
		.max(100, "El segundo nombre no puede superar los 100 caracteres")
		.optional()
		.transform((val) => (val && val.length > 0 ? val : null)),
	primer_apellido: z
		.string()
		.trim()
		.min(2, "El primer apellido debe tener al menos 2 caracteres")
		.max(100, "El primer apellido no puede superar los 100 caracteres"),
	segundo_apellido: z
		.string()
		.trim()
		.max(100, "El segundo apellido no puede superar los 100 caracteres")
		.optional()
		.transform((val) => (val && val.length > 0 ? val : null)),
	fecha_contratacion: z
		.string()
		.min(1, "La fecha de contratación es requerida")
		.refine((dateStr) => {
			if (!dateStr) return false;
			const d = new Date(dateStr);
			const hoy = new Date();
			hoy.setHours(23, 59, 59, 999);
			return d <= hoy;
		}, "La fecha de contratación no puede ser futura"),
	fecha_nacimiento: z
		.string()
		.min(1, "La fecha de nacimiento es requerida")
		.refine((dateStr) => {
			if (!dateStr) return false;
			const birth = new Date(dateStr);
			const hoy = new Date();
			let age = hoy.getFullYear() - birth.getFullYear();
			const monthDiff = hoy.getMonth() - birth.getMonth();
			if (monthDiff < 0 || (monthDiff === 0 && hoy.getDate() < birth.getDate())) {
				age--;
			}
			return age >= 18;
		}, "El vendedor debe ser mayor de 18 años"),
	telefono: z
		.string()
		.trim()
		.min(8, "El teléfono debe tener al menos 8 dígitos")
		.max(20, "El teléfono no puede superar los 20 caracteres"),
	estado: z.boolean().default(true),
});

export type SellerFormInput = z.input<typeof sellerSchema>;
export type SellerPayload = z.output<typeof sellerSchema>;