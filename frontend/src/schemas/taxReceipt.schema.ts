import { z } from "zod";

export const taxReceiptSchema = z
	.object({
		correlativo_minimo: z
			.string()
			.trim()
			.length(19, "El correlativo mínimo debe tener 19 caracteres (ej. 000-001-01-00000001)")
			.regex(
				/^\d{3}-\d{3}-\d{2}-\d{8}$/,
				"Formato inválido. Debe ser 000-001-01-00000001",
			),
		correlativo_maximo: z
			.string()
			.trim()
			.length(19, "El correlativo máximo debe tener 19 caracteres (ej. 000-001-01-00009999)")
			.regex(
				/^\d{3}-\d{3}-\d{2}-\d{8}$/,
				"Formato inválido. Debe ser 000-001-01-00009999",
			),
		fecha_limite: z
			.string()
			.min(1, "La fecha límite de emisión es requerida")
			.refine((dateStr) => {
				if (!dateStr) return false;
				const d = new Date(dateStr);
				const hoy = new Date();
				hoy.setHours(0, 0, 0, 0);
				return d >= hoy;
			}, "La fecha límite de emisión no puede estar vencida"),
	})
	.refine(
		(data) => {
			if (data.correlativo_minimo && data.correlativo_maximo) {
				return data.correlativo_minimo <= data.correlativo_maximo;
			}
			return true;
		},
		{
			message: "El correlativo mínimo no puede ser mayor que el correlativo máximo",
			path: ["correlativo_maximo"],
		},
	);

export type TaxReceiptFormInput = z.input<typeof taxReceiptSchema>;
export type TaxReceiptPayload = z.output<typeof taxReceiptSchema>;